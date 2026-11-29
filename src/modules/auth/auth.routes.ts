import { Router } from "express";
import { usersAuthControllers } from "./auth.controllers";

const router = Router();
//register user ->
router.post("/signup",usersAuthControllers.registerUser);

export const usersAuthRouter =  router;