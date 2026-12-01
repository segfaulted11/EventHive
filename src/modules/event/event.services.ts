import { pool } from "../../db";
import AppError from "../../errors/AppError";
const validateEventId = (id: string) => {
  if (!/^[1-9]\d*$/.test(id)) {
    throw new AppError(400, "Invalid event ID");
  }
};

const insertEventIntoDb = async (payLoad: any, organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payLoad ?? {};

  const errors = [];

  if (typeof title !== "string" || !title.trim()) {
    errors.push({
      field: "title",
      message: "Title is required",
    });
  }

  if (!date || Number.isNaN(Date.parse(date))) {
    errors.push({
      field: "date",
      message: "A valid date is required",
    });
  }

  const seats = Number(total_seats);

  if (
    total_seats === undefined ||
    total_seats === null ||
    !Number.isInteger(seats) ||
    seats <= 0
  ) {
    errors.push({
      field: "total_seats",
      message: "Must be a positive integer",
    });
  }

  const eventPrice = Number(price);

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(eventPrice) ||
    eventPrice < 0
  ) {
    errors.push({
      field: "price",
      message: "Must be a valid non-negative number",
    });
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  const result = await pool.query(
    `INSERT INTO events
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
      RETURNING *`,
    [
      title.trim(),
      description ?? null,
      category ?? null,
      date,
      location ?? null,
      seats,
      eventPrice,
      organizerId,
    ]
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
  validateEventId(id);

  const result = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result;
};
const updateEventFromDb = async (
  payLoad: any,
  id: string,
  organizerId: number
) => {
  validateEventId(id);

  // 1. Reject an empty request body
  if (
    !payLoad ||
    typeof payLoad !== "object" ||
    Array.isArray(payLoad) ||
    Object.keys(payLoad).length === 0
  ) {
    throw new AppError(400, "Request body cannot be empty");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 2. Find event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id, total_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 3. Check ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(
        403,
        "You are not authorized to update this event"
      );
    }

    // 4. Validate supplied fields
    const errors = [];

    if (
      payLoad.title !== undefined &&
      (typeof payLoad.title !== "string" || !payLoad.title.trim())
    ) {
      errors.push({
        field: "title",
        message: "Title cannot be empty",
      });
    }

    if (
      payLoad.date !== undefined &&
      (typeof payLoad.date !== "string" ||
        Number.isNaN(Date.parse(payLoad.date)))
    ) {
      errors.push({
        field: "date",
        message: "Please provide a valid date",
      });
    }

    if (payLoad.total_seats !== undefined &&
        payLoad.total_seats !== null) {
      const newTotalSeats = Number(payLoad.total_seats);

      if (!Number.isInteger(newTotalSeats) || newTotalSeats <= 0) {
        errors.push({
          field: "total_seats",
          message: "Must be a positive integer",
        });
      }
    }

    if (payLoad.price !== undefined && payLoad.price !== null) {
      const newPrice = Number(payLoad.price);

      if (!Number.isFinite(newPrice) || newPrice < 0) {
        errors.push({
          field: "price",
          message: "Must be a non-negative number",
        });
      }
    }

    for (const field of ["description", "category", "location"]) {
      if (
        payLoad[field] !== undefined &&
        payLoad[field] !== null &&
        typeof payLoad[field] !== "string"
      ) {
        errors.push({
          field,
          message: "Must be a string",
        });
      }
    }

    if (errors.length > 0) {
      throw new AppError(400, "Validation Error", errors);
    }

    // 5. Check confirmed tickets before reducing capacity
    if (
      payLoad.total_seats !== undefined &&
      payLoad.total_seats !== null
    ) {
      const newTotalSeats = Number(payLoad.total_seats);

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

      if (newTotalSeats < confirmedTickets) {
        throw new AppError(
          400,
          `Cannot reduce capacity below ${confirmedTickets} confirmed tickets`
        );
      }
    }

    // 6. Update event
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
        title?.trim() ?? null,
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
  id: string,
  organizerId: number
) => {
  validateEventId(id);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find event and lock its row
    const eventResult = await client.query(
      `SELECT id, organizer_id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 2. Check ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(
        403,
        "You are not authorized to delete this event"
      );
    }

    // 3. Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [id]
    );

    if (bookingResult.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete an event with confirmed bookings"
      );
    }

    // 4. Delete event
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
