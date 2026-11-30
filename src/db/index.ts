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
  //table for users ->
  try {
    await pool.query(`
  CREATE TABLE IF NOT EXISTS events(
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    date TIMESTAMP NOT NULL,
    location VARCHAR(255),
    total_seats INT NOT NULL,
    available_seats INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
  );
`);
    console.log("database is connected!");
  } catch (error) {
    console.log(error)
  }
};