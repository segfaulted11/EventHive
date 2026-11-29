import express from "express";
import { usersAuthRouter } from "./modules/auth/auth.routes";
import { initDB } from "./db";
const app = express();
const PORT = 3000;
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

initDB();

// root route
app.get("/", (req, res) => {
res.status(200).json({
  success: true,
  message: "This is the root route",
});
});
//users endpoint->
app.use("/api/v1/auth",usersAuthRouter);

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
