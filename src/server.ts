import express, { Request, Response } from "express";
import { Pool } from "pg";
const app = express();
const PORT = 3000;
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//database
const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_P32IyaXeiVZB@ep-steep-mode-bi2plq7f.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=false&channel_binding=require",
});
//database initialization and creating table(s)
const initDB = async () => {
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
initDB();

// root route
app.get("/", (req, res) => {
res.status(200).json({
  success: true,
  message: "This is the root route",
});
});
//users register->
app.post("/api/v1/auth/signup", async(req: Request, res: Response) => {
  try {
    const reqBody = req.body;
    const {name,email,password} = reqBody;
const userRole = reqBody.role ?? "attendee";

    //storing the user data on the database 
    const result = await pool.query(`
      INSERT INTO users (name,email,role,password) VALUES($1,$2,$3,$4) RETURNING *
      `,[name,email,userRole,password]);
    res.status(201).json({
      success: true,
      message: "User Registered Successfully!",
      data : result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "User registration unsuccessful!",
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
