import { Request, Response } from "express";
import { bookingServices } from "./booking.services";

const createBooking = async (req: Request, res: Response) => {
  try {
    const { event_id, tickets_booked, attendee_id } = req.body;

    const result = await bookingServices.insertBookingIntoDb(
      Number(event_id),
      Number(attendee_id),
      Number(tickets_booked)
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully!",
      data: result,
    });

  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};
const getUserBookings = async (req: Request, res: Response) => {
  try {
    const attendeeId = Number(req.query.attendee_id);
// const userId = req.user?.id
    if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendee ID",
      });
    }

    const result = await bookingServices.getUserBookingsFromDb(
      attendeeId
    );

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};
const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const attendeeId = Number(req.query.attendee_id);

    if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid attendee ID",
      });
    }

    const result = await bookingServices.cancelBookingInDb(
      bookingId,
      attendeeId
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });

  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Something went wrong!",
    });
  }
};
export const bookingControllers = {
  createBooking,
  getUserBookings,
  cancelBooking
};