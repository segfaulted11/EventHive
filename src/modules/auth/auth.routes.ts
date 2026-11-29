import { Router } from "express";
import { usersAuthControllers } from "./auth.controllers";

const router = Router();
//register user ->
router.post("/signup",usersAuthControllers.registerUser);
//login user ->
router.post("/login",usersAuthControllers.loginUser)

export const usersAuthRouter =  router;