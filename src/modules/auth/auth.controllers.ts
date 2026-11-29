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
const loginUser = async(req: Request, res: Response) => {
  try {
    const reqBody = req.body;
    const result =await authUsersServices.logInUserIntoDb(reqBody);
    const {id,name,email,role} = result;
    res.status(200).json({
      success: true,
      message: "User Login Successful!",
      data : {id : id, name : name, email : email, role : role},
    });
  } catch (error : any) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
export const usersAuthControllers = {
registerUser,
loginUser
}