import { pool } from "../../db";

const insertBookingIntoDb = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
) => {

    if (!Number.isInteger(eventId) || eventId <= 0) {
  throw Object.assign(new Error("Invalid event ID"), {
    statusCode: 400,
  });
}

if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
  throw Object.assign(new Error("Invalid attendee ID"), {
    statusCode: 400,
  });
}

if (!Number.isInteger(ticketsBooked) || ticketsBooked <= 0) {
  throw Object.assign(
    new Error("Tickets booked must be a positive integer"),
    { statusCode: 400 }
  );
}

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id, date, available_seats, price
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event not found"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 2. Prevent organizer from booking own event
    if (Number(event.organizer_id) === attendeeId) {
      throw Object.assign(
        new Error("Organizers cannot book their own events"),
        { statusCode: 403 }
      );
    }

    // 3. Check whether event has already passed
    if (new Date(event.date).getTime() <= Date.now()) {
      throw Object.assign(
        new Error("This event has already passed"),
        { statusCode: 400 }
      );
    }

    // 4. Check available seats
    if (event.available_seats < ticketsBooked) {
      throw Object.assign(
        new Error("Sold out / Insufficient seats"),
        { statusCode: 400 }
      );
    }

    // 5. Calculate total price and insert booking
    const bookingResult = await client.query(
      `INSERT INTO bookings
        (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2,  $3::INTEGER, ($4::numeric * $3)::numeric(10,2), 'confirmed')
       RETURNING *`,
      [eventId, attendeeId, ticketsBooked, event.price]
    );

    // 6. Decrease available seats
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
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw Object.assign(new Error("Invalid booking ID"), {
      statusCode: 400,
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find booking and its associated event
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
      throw Object.assign(new Error("Booking not found"), {
        statusCode: 404,
      });
    }

    const booking = bookingResult.rows[0];

    // 2. Check booking ownership
    if (Number(booking.attendee_id) !== attendeeId) {
      throw Object.assign(
        new Error("You are not authorized to cancel this booking"),
        { statusCode: 403 }
      );
    }

    // validation for attendeeId too, just like validatopn for bookingId
if (!Number.isInteger(attendeeId) || attendeeId <= 0) {
  throw Object.assign(new Error("Invalid attendee ID"), {
    statusCode: 400,
  });
}
    // 3. Check whether booking is already cancelled
    if (booking.status === "cancelled") {
      throw Object.assign(
        new Error("Booking is already cancelled"),
        { statusCode: 409 }
      );
    }

    // 4. Check whether event has already started
    if (new Date(booking.event_date).getTime() <= Date.now()) {
      throw Object.assign(
        new Error("Cannot cancel booking after the event has started"),
        { statusCode: 400 }
      );
    }

    // 5. Update booking status
    const updatedBooking = await client.query(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // 6. Restore available seats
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