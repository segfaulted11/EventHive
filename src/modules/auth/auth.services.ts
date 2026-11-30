import bcrypt from "bcryptjs";
import { pool } from "../../db";
import jwt from "jsonwebtoken";
import config from "../../config";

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
const logInUserIntoDb = async (payLoad: {
  email: string;
  password: string;
}) => {
  const { email, password } = payLoad;

  //check if user exists in database ->
  const doesUserExist = await pool.query(
    `
    SELECT * FROM users WHERE email=$1
      `,
    [email],
  );
  console.log(doesUserExist.rows[0])
  if (doesUserExist.rowCount === 0) {
    throw new Error("User doesnt exist");
  }
  //check if the user got the password right->
  const hashedPassword = doesUserExist.rows[0].password;
  const matchThePasswords = await bcrypt.compare(password, hashedPassword);
  if (!matchThePasswords) {
    throw new Error("password is wrong!");
  }

  //now, implementing the token(JWT) ->
  const {id, role} = doesUserExist.rows[0];
  const jwtPayLoad = {
    id : id,
    role : role
  }
const accessToken = jwt.sign(
  jwtPayLoad,
  config.jwt_secret_token,
  {"expiresIn":"1d"}
)
const user = doesUserExist.rows[0];
for (const key of ['created_at', 'updated_at', 'password']) {
  delete user[key];
}
    return {token : accessToken,user};
};

export const authUsersServices = {
  insertUserIntoDb,
  logInUserIntoDb,
};
