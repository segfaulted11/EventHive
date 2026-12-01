import { Router } from "express";
import { bookingControllers } from "./booking.controllers";
import authMiddleware from "../../middlewares/auth";
import authorize from "../../middlewares/authorize";

const router = Router();
router.post(
  "/",
  authMiddleware,
  authorize("attendee"),
  bookingControllers.createBooking,
);
router.get(
  "/",
  authMiddleware,
  authorize("attendee"),
  bookingControllers.getUserBookings,
);
router.patch(
  "/:id/cancel",
  authMiddleware,
  authorize("attendee"),
  bookingControllers.cancelBooking,
);
export const bookingRouter = router;
