import bcrypt from "bcryptjs";
import { pool } from "../../db";

const insertUserIntoDb = async (payLoad: any) => {
  const { name, email, password } = payLoad;
  const userRole = payLoad.role ?? "attendee";
  const hashedPass = await bcrypt.hash(password, 10);
  //storing the user data on the database
  const result = await pool.query(
    `
      INSERT INTO users (name,email,role,password) VALUES($1,$2,$3,$4) RETURNING *
      `,
    [name, email, userRole, hashedPass],
  );
  delete result.rows[0].password;
  return result;
};
const logInUserIntoDb = async (payLoad: any) => {
  const { email, password } = payLoad;

  //check if user exists in database ->
  const doesUserExist = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
      `,
    [email],
  );
  if (doesUserExist.rowCount === 0) {
    throw new Error("User doesnt exist");
  }
  //check if the user got the password right->
  const hashedPassword = doesUserExist.rows[0].password;
  const matchThePasswords = await bcrypt.compare(password, hashedPassword);
  if (!matchThePasswords) {
    throw new Error("password is wrong!");
  }

    return doesUserExist.rows[0];
};

export const authUsersServices = {
  insertUserIntoDb,
  logInUserIntoDb,
};
