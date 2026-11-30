import { Request, Response } from "express";
import { eventServices } from "./event.services";

const createEvent = async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getEvents = async (req: Request, res: Response) => {
  try {
    const result = await eventServices.getEventsFromDb();
    res.status(200).json({
      success: true,
      message: "Events retrieved Successfully!",
      data: result.rows,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const getEvent = async (req: Request, res: Response) => {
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
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const updateEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const reqBody = req.body;
    const result = await eventServices.updateEventFromDb(reqBody, id as string);
    // console.log(result.rows[0])
    //before updating, check if the user exists in the first place
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event NOT FOUND!",
      });
    }
    res.status(200).json({
      success: true,
      message: "Event updated Successfully!",
      data: result.rows[0],
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const deleteEvent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await eventServices.deleteEventFromDb(id as string);
    // console.log(result.rows[0]);

    //before deleting check if the event exists
    if (result.rowCount === 0) {
      res.status(404).json({
        success: false,
        message: "Event NOT FOUND!",
      });
    }
    res.status(200).json({
      success: true,
      message: "Event DELETED SUCCESSFULLY!",
      data: null,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
export const eventControllers = {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
};
