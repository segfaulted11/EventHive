import { Router } from "express";
import { eventControllers } from "./event.controllers";
import authMiddleware from "../../middlewares/auth";
import authorize from "../../middlewares/authorize";

const router = Router();

//public routes
router.get("/", eventControllers.getEvents);
router.get("/:id", eventControllers.getEvent);

// Organizer-only routes (protected routes)
router.post(
  "/",
  authMiddleware, // 1. Is the user logged in?
  authorize("organizer"),// 2. Does the user have the required role?
  eventControllers.createEvent,// 3. Execute the controller
);
router.put(
  "/:id",
  authMiddleware,
  authorize("organizer"),
  authMiddleware,
  eventControllers.updateEvent,
);
router.delete(
  "/:id",
  authMiddleware,
  authorize("organizer"),
  authMiddleware,
  eventControllers.deleteEvent,
);

export const eventRouter = router;
