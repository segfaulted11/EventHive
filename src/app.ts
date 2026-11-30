import express, { Application } from "express";
import { usersAuthRouter } from "./modules/auth/auth.routes";
import { eventRouter } from "./modules/event/event.routes";
const app : Application= express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// root route
app.get("/", (req, res) => {
res.status(200).json({
  success: true,
  message: "This is the root route",
});
});
//users endpoint->
app.use("/api/v1/auth",usersAuthRouter);

//users endpoint->
app.use("/api/v1/events",eventRouter);



export default app;