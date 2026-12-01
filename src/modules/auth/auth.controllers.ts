import { NextFunction, Request, Response } from "express";
import { authUsersServices } from "./auth.services";

const registerUser = async(req: Request, res: Response, next : NextFunction) => {
  try {
    const reqBody = req.body;
    const result =await authUsersServices.insertUserIntoDb(reqBody);
    res.status(201).json({
      success: true,
      message: "User Registered Successfully!",
      data : result
    });
  } catch (error) {
next(error)
  }
}
const loginUser = async(req: Request, res: Response,next : NextFunction) => {
  try {
    const reqBody = req.body;
    const result =await authUsersServices.logInUserIntoDb(reqBody);
    res.status(200).json({
      success: true,
      message: "User Login Successful!",
      data : result
    });
  } catch (error) {
    next(error);
  }
}
export const usersAuthControllers = {
registerUser,
loginUser
}