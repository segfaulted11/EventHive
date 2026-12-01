import { Request, Response, NextFunction } from "express";
import { bookingServices } from "./booking.services";
const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { event_id, tickets_booked } = req.body;

    // Always get attendee ID from the verified JWT
    const attendeeId = req.user!.id;

    const result = await bookingServices.insertBookingIntoDb(
      Number(event_id),
      attendeeId,
      Number(tickets_booked)
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully!",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
const getUserBookings = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const attendeeId = req.user!.id;

    const result = await bookingServices.getUserBookingsFromDb(attendeeId);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingId = Number(req.params.id);
    const attendeeId = req.user!.id;

    const result = await bookingServices.cancelBookingInDb(
      bookingId,
      attendeeId
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const bookingControllers = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
