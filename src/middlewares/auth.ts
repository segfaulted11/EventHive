import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
type JwtPayload = {
  id: number;
  role: "attendee" | "organizer";
};

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    const token = authHeader?.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized! No token provided.",
      });
    }
    const decoded = jwt.verify(token, config.jwt_secret_token) as JwtPayload;

    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token!",
    });
  }
};
export default authMiddleware;