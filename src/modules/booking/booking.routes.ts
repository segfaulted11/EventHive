import { Router } from "express";
import { bookingControllers } from "./booking.controllers";

const router = Router();
router.post("/",bookingControllers.createBooking)
router.get("/", bookingControllers.getUserBookings);
router.patch("/:id/cancel", bookingControllers.cancelBooking);
export const bookingRouter = router;