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
const updateEventFromDb = async (payLoad: any, id: string) => {
  const { title, description, category, date, location, total_seats, price } =
    payLoad;
  const result = await pool.query(
    `
UPDATE events
SET
title = COALESCE($1,title),
description = COALESCE($2,description),
category = COALESCE($3,category),
date = COALESCE($4,date),
location = COALESCE($5,location),
total_seats = COALESCE($6,total_seats),
price = COALESCE($7,price)
WHERE id=$8 RETURNING *
      `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      price ?? null,
      id,
    ],
  );
  return result;
};
const deleteEventFromDb = async (id: string) => {
  const result = await pool.query(
    `
  DELETE FROM events WHERE id=$1 RETURNING * 
  `,
    [id],
  );
  return result;
};
export const eventServices = {
  insertEventIntoDb,
  getEventsFromDb,
  getEventFromDb,
  updateEventFromDb,
  deleteEventFromDb,
};
