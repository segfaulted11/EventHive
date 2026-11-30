import { Router } from "express";
import { eventControllers } from "./event.controllers";

const router = Router();
router.post("/",eventControllers.createEvent);
router.get("/",eventControllers.getEvents);
router.get("/:id",eventControllers.getEvent);
router.put("/:id",eventControllers.updateEvent);
router.delete("/:id",eventControllers.deleteEvent);
export const eventRouter = router;      