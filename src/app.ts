import express, { Application } from "express";
import { usersAuthRouter } from "./modules/auth/auth.routes";
import { eventRouter } from "./modules/event/event.routes";
import { bookingRouter } from "./modules/booking/booking.routes";
import globalErrorHandler from "./middlewares/globalErrorHandler";

//server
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

//events endpoint->
app.use("/api/v1/events",eventRouter);

//bookings endpoint->
app.use("/api/v1/bookings",bookingRouter);

// Centralized error handler (must be last)
app.use(globalErrorHandler);

export default app;