import { Router } from "express";
import { User } from "../models/User";
import { UserController } from "../controllers/userController";
import { validateUserInput } from "../middlewares/validateUser";
import { authenticate } from "../middlewares/authMiddleware";
import { authRateLimit } from "../config/rateLimits";
import pool from "../config/database";

const userRouter = Router();
const userRepository = new User(pool);
const userController = new UserController(userRepository);

/**
 * Public routes
 */
userRouter.post(
  "/register",
  validateUserInput,
  userController.registerNewUser.bind(userController) as any
);

userRouter.post(
  "/login",
  authRateLimit,
  userController.loginUser.bind(userController) as any
);

/**
 * Protected routes (require authentication)
 */
userRouter.get(
  "/",
  authenticate,
  userController.listAllUsers.bind(userController) as any
);

userRouter.get(
  "/:id",
  authenticate,
  userController.fetchUserById.bind(userController) as any
);

userRouter.put(
  "/:id",
  authenticate,
  validateUserInput,
  userController.updateUserData.bind(userController) as any
);

userRouter.delete(
  "/:id",
  authenticate,
  userController.removeUser.bind(userController) as any
);

export default userRouter;
