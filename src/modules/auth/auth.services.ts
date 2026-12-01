import bcrypt from "bcryptjs";
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import config from "../../config";
import AppError from "../../errors/AppError";

const insertUserIntoDb = async (payLoad: any) => {
  const { name, email, password } = payLoad ?? {};
  const userRole = payLoad?.role ?? "attendee";

  // 1. Validate input
  const errors = [];

  if (typeof name !== "string" || !name.trim()) {
    errors.push({
      field: "name",
      message: "Name is required"
    });
  }

  if (typeof email !== "string" || !email.trim()) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push({
      field: "email",
      message: "Please provide a valid email"
    });
  }

  if (typeof password !== "string" || !password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  }

  if (!["attendee", "organizer"].includes(userRole)) {
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer"
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  // 2. Hash password
  const hashedPass = await bcrypt.hash(password, 10);

  // 3. Insert user into database
  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, role, password)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name.trim(), email.trim().toLowerCase(), userRole, hashedPass]
    );

    const { password: pass, ...user } = result.rows[0];

    return user;

  } catch (error: any) {
    // PostgreSQL error code 23505 = unique constraint violation
    if (error.code === "23505") {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }
};

const logInUserIntoDb = async (payLoad: {
  email: string;
  password: string;
}) => {
  const { email, password } = payLoad ?? {};

  // 1. Validate input
  const errors = [];

  if (typeof email !== "string" || !email.trim()) {
    errors.push({
      field: "email",
      message: "Email is required"
    });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push({
      field: "email",
      message: "Please provide a valid email"
    });
  }

  if (typeof password !== "string" || !password) {
    errors.push({
      field: "password",
      message: "Password is required"
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  // 2. Check whether user exists
  const doesUserExist = await pool.query(
    `SELECT * FROM users WHERE email = $1`,
    [email.trim().toLowerCase()]
  );

  // 3. Same error for unknown email and incorrect password
  if (doesUserExist.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  // 4. Compare passwords
  const userFromDb = doesUserExist.rows[0];

  const matchThePasswords = await bcrypt.compare(
    password,
    userFromDb.password
  );

  if (!matchThePasswords) {
    throw new AppError(401, "Invalid email or password");
  }

  // 5. Generate JWT
  const { id, role } = userFromDb;

  const jwtPayLoad = { id, role };

  const accessToken = jwt.sign(
    jwtPayLoad,
    config.jwt_secret_token,
    { expiresIn: "1d" }
  );

  // 6. Remove sensitive fields
  const {
    password: hashedPassword,
    created_at,
    updated_at,
    ...user
  } = userFromDb;

  return {
    token: accessToken,
    user
  };
};


export const authUsersServices = {
  insertUserIntoDb,
  logInUserIntoDb,
};
