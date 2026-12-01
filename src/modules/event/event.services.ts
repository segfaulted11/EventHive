import { pool } from "../../db";

const insertEventIntoDb = async (payLoad: any, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payLoad;

  const result = await pool.query(
    `
      INSERT INTO events
      (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES($1,$2,$3,$4,$5,$6,$6,$7,$8)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result;
};

const getEventsFromDb = async () => {
  const result = await pool.query(
    `
    SELECT * FROM events
      `,
  );
  return result;
};
const getEventFromDb = async (id: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events WHERE id=$1
      `,
    [id],
  );
  return result;
};

const updateEventFromDb = async (
  payLoad: any,
  id: string,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id, total_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event NOT FOUND!"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 2. Check ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw Object.assign(
        new Error("You are not authorized to update this event!"),
        { statusCode: 403 }
      );
    }

    // 3. Validate new capacity if total_seats is being updated
    if (payLoad.total_seats !== undefined && payLoad.total_seats !== null) {
      const newTotalSeats = Number(payLoad.total_seats);

      if (!Number.isInteger(newTotalSeats) || newTotalSeats <= 0) {
        throw Object.assign(
          new Error("Total seats must be a positive integer"),
          { statusCode: 400 }
        );
      }

      // Count confirmed tickets
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS confirmed_tickets
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id]
      );

      const confirmedTickets = Number(
        bookingResult.rows[0].confirmed_tickets
      );

      // Prevent capacity from going below confirmed tickets
      if (newTotalSeats < confirmedTickets) {
        throw Object.assign(
          new Error(
            `Cannot reduce capacity below ${confirmedTickets} confirmed tickets`
          ),
          { statusCode: 400 }
        );
      }
    }

    // 4. Update the event
    const {
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
    } = payLoad;

    const result = await client.query(
      `UPDATE events
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         date = COALESCE($4, date),
         location = COALESCE($5, location),
         total_seats = COALESCE($6, total_seats),
         available_seats = available_seats +
           (COALESCE($6, total_seats) - total_seats),
         price = COALESCE($7, price),
         updated_at = NOW()
       WHERE id = $8 AND organizer_id = $9
       RETURNING *`,
      [
        title ?? null,
        description ?? null,
        category ?? null,
        date ?? null,
        location ?? null,
        total_seats ?? null,
        price ?? null,
        id,
        organizerId,
      ]
    );

    await client.query("COMMIT");

    return result;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};
const deleteEventFromDb = async (
  id : string,
  organizerId: number
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw Object.assign(new Error("Event NOT FOUND!"), {
        statusCode: 404,
      });
    }

    const event = eventResult.rows[0];

    // 2. Check event ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw Object.assign(
        new Error("You are not authorized to delete this event!"),
        { statusCode: 403 }
      );
    }

    // 3. Check for confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [id]
    );

    if (bookingResult.rows.length > 0) {
      throw Object.assign(
        new Error("Cannot delete an event with confirmed bookings!"),
        { statusCode: 409 }
      );
    }

    // 4. Delete the event
    const result = await client.query(
      `DELETE FROM events
       WHERE id = $1 AND organizer_id = $2
       RETURNING *`,
      [id, organizerId]
    );

    await client.query("COMMIT");

    return result;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};
export const eventServices = {
  insertEventIntoDb,
  getEventsFromDb,
  getEventFromDb,
  updateEventFromDb,
  deleteEventFromDb,
};
