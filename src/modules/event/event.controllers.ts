import { NextFunction, Request, Response } from "express";
import { eventServices } from "./event.services";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reqBody = req.body;

    // Get organizer ID from the authenticated user's JWT
    const organizerId = req.user!.id;

    const result = await eventServices.insertEventIntoDb(
      reqBody,
      organizerId
    );

    res.status(201).json({
      success: true,
      message: "Event created Successfully!",
      data: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};
const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await eventServices.getEventsFromDb();
    res.status(200).json({
      success: true,
      message: "Events retrieved Successfully!",
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};
const getEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await eventServices.getEventFromDb(id as string);
    //before deleting, check if the user exists in the first place
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event NOT FOUND!",
      });
    }
    res.status(200).json({
      success: true,
      message: "Event retrieved Successfully!",
      data: result.rows,
    });
  }catch (error) {
    next(error);
  }
};
const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const reqBody = req.body;
    const organizerId = req.user!.id;

    const result = await eventServices.updateEventFromDb(
      reqBody,
      id as string,
      organizerId
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Event NOT FOUND!",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Event updated Successfully!",
      data: result.rows[0],
    });

  } catch (error) {
    next(error);
  }
};
const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const organizerId = req.user!.id;

    const result = await eventServices.deleteEventFromDb(
      id as string,
      organizerId
    );

    return res.status(200).json({
      success: true,
      message: "Event DELETED SUCCESSFULLY!",
      data: null,
    });

  } catch (error) {
    next(error);
  }
};
export const eventControllers = {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
};
