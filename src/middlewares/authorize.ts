
import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";

type UserRole = "attendee" | "organizer";

const authorize = (...requiredRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(
        new AppError(401, "You are not authenticated!")
      );
    }

    if (!requiredRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          "You don't have permission to access this resource!"
        )
      );
    }

    next();
  };
};

export default authorize;
