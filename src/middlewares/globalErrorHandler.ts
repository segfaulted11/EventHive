import { Request, Response, NextFunction } from "express";
import AppError from "../errors/AppError";

const globalErrorHandler = (
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors;

  if (error instanceof AppError) {
    statusCode = error.statusCode;
    message = error.message;
    errors = error.errors;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors })
  });
};

export default globalErrorHandler;
