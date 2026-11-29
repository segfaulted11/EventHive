import { Request, Response } from "express";
import { authUsersServices } from "./auth.services";

const registerUser = async(req: Request, res: Response) => {
  try {
    const reqBody = req.body;
    const result =await authUsersServices.insertUserIntoDb(reqBody);
    res.status(201).json({
      success: true,
      message: "User Registered Successfully!",
      data : result.rows[0]
    });
  } catch (error : any) {
    res.status(500).json({
      success: false,
      message: "User registration unsuccessful!",
    });
  }
}
export const usersAuthControllers = {
registerUser
}