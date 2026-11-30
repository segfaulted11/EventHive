import { Router } from "express";
import { eventControllers } from "./event.controllers";
import authMiddleware from "../../middlewares/auth";

const router = Router();
router.post("/",authMiddleware,eventControllers.createEvent);
router.get("/",eventControllers.getEvents);
router.get("/:id",eventControllers.getEvent);
router.put("/:id",authMiddleware,eventControllers.updateEvent);
router.delete("/:id",authMiddleware,eventControllers.deleteEvent);
export const eventRouter = router;      