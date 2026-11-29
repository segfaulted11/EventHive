import { Pool } from "pg";

//database
export const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_P32IyaXeiVZB@ep-steep-mode-bi2plq7f.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require",
});
//database initialization and creating table(s)
export const initDB = async () => {
  try {
    //table for users
    await pool.query(`
  CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255),
    role VARCHAR(50) DEFAULT 'attendee',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
`);
    console.log("database is connected!");
  } catch (error) {
    console.log(error)
  }
};