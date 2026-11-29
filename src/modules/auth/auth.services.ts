import { pool } from "../../db";

const insertUserIntoDb = async (payLoad: any) => {
  const { name, email, password } = payLoad;
  const userRole = payLoad.role ?? "attendee";
  //storing the user data on the database
  const result = await pool.query(
    `
      INSERT INTO users (name,email,role,password) VALUES($1,$2,$3,$4) RETURNING *
      `,
    [name, email, userRole, password],
  );
  return result;
};
export const authUsersServices = {
  insertUserIntoDb,
};
