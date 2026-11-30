import { Router } from "express";
import { bookingControllers } from "./booking.controllers";
import authMiddleware from "../../middlewares/auth";

const router = Router();
router.post("/", authMiddleware, bookingControllers.createBooking);
router.get("/", authMiddleware, bookingControllers.getUserBookings);
router.patch("/:id/cancel", authMiddleware, bookingControllers.cancelBooking);
export const bookingRouter = router;
