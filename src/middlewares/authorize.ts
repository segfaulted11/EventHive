import { Request, Response, NextFunction } from "express";

type UserRole = "attendee" | "organizer";

const authorize = (...requiredRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    //Check whether the user is authenticated(check authentication)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "You are not authenticated!",
      });
    }
    //check the user's role(check authorization)
    if (!requiredRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to access this resource!",
      });
    }
    //permission granted
    next();
  };
};
export default authorize;