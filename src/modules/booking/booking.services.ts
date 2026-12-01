import { pool } from "../../db";
import AppError from "../../errors/AppError";


const insertBookingIntoDb = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number
) => {
  // 1. Validate input
  if (!Number.isInteger(eventId) || eventId <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
    throw new AppError(400, "Invalid attendee ID");
  }

  if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
    throw new AppError(400, "Tickets booked must be a positive integer");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Find event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id, date, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 3. Prevent organizer from booking own event
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    // 4. Check whether event has already passed
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "This event has already passed");
    }

    // 5. Check available seats
    if (event.available_seats < ticketsBooked) {
      throw new AppError(400, "Sold out / Insufficient seats");
    }

    // 6. Calculate total price and insert booking
    const bookingResult = await client.query(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3::INTEGER, ($4::numeric * $3)::numeric(10,2), 'confirmed')
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, event.price]
    );

    // 7. Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = NOW()
       WHERE id = $2`,
      [ticketsBooked, eventId]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};
const getUserBookingsFromDb = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
        b.id,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at

     FROM bookings b

     INNER JOIN events e
     ON b.event_id = e.id

     WHERE b.attendee_id = $1

     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};
const cancelBookingInDb = async (
  bookingId: number,
  attendeeId: number
) => {
  // 1. Validate IDs
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new AppError(400, "Invalid booking ID");
  }

  if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
    throw new AppError(400, "Invalid attendee ID");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Find booking and its associated event
    const bookingResult = await client.query(
      `SELECT
          b.id,
          b.event_id,
          b.attendee_id,
          b.tickets_booked,
          b.total_price,
          b.status,
          b.created_at,
          e.date AS event_date
       FROM bookings b
       INNER JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // 3. Check booking ownership
    if (Number(booking.attendee_id) !== attendeeId) {
      throw new AppError(
        403,
        "You are not authorized to cancel this booking"
      );
    }

    // 4. Check whether booking is already cancelled
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // 5. Check whether event has already started
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );
    }

    // 6. Update booking status
    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // 7. Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = NOW()
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");

    return updatedBooking.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

export const bookingServices ={
    insertBookingIntoDb,
    getUserBookingsFromDb,
    cancelBookingInDb
}