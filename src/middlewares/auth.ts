
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import AppError from "../errors/AppError";

const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "Unauthorized! Please login first.");
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError(401, "Invalid authorization token");
    }

    const decoded = jwt.verify(token, config.jwt_secret_token);

    req.user = decoded as {
      id: number;
      role: "attendee" | "organizer";
    };

    next();

  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    return next(error);
  }
};

export default authMiddleware;
