import { Request, Response } from "express";
import { User, IUser } from "../models/User";
import { generateToken } from "../helpers/jwt";
import { parseId, ValidationError } from "../utils/validators";

interface UserIdParams {
  id: string;
}

interface AuthRequest {
  firstName: string;
  password: string;
}

/**
 * UserController handles all user-related HTTP requests
 * Manages CRUD operations and authentication
 */
export class UserController {
  constructor(private userService: User) { }

  /**
   * GET /users - Retrieve all users
   */
  async listAllUsers(req: Request, res: Response): Promise<void> {
    try {
      const allUsers = await this.userService.getAll();
      res.status(200).json({
        success: true,
        count: allUsers.length,
        data: allUsers,
      });
    } catch (error) {
      console.error("Error retrieving users list:", error);
      res.status(500).json({
        success: false,
        message: "Failed to retrieve users",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * GET /users/:id - Get specific user by ID
   */
  async fetchUserById(req: Request<UserIdParams>, res: Response): Promise<void> {
    try {
      const userId = parseId(req.params?.id, "user");
      const foundUser = await this.userService.getById(userId);

      if (!foundUser) {
        res.status(404).json({
          success: false,
          message: `User with ID ${userId} not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: foundUser,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error fetching user:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /users - Register new user
   */
  async registerNewUser(req: Request, res: Response): Promise<void> {
    try {
      const newUserData: IUser = req.body;
      const createdUser = await this.userService.create(newUserData);

      const jwtToken = generateToken({
        id: createdUser.id!,
        firstName: createdUser.firstName,
        lastName: createdUser.lastName,
      });

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        data: {
          user: createdUser,
          token: jwtToken,
        },
      });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({
        success: false,
        message: "Failed to register user",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * PUT /users/:id - Update user information
   */
  async updateUserData(req: Request<UserIdParams>, res: Response): Promise<void> {
    try {
      const userId = parseId(req.params?.id, "user");
      const updateData: IUser = req.body;

      const updatedUser = await this.userService.update(userId, updateData);

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          message: `User with ID ${userId} not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "User updated successfully",
        data: updatedUser,
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error updating user:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update user",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * DELETE /users/:id - Remove user from system
   */
  async removeUser(req: Request<UserIdParams>, res: Response): Promise<void> {
    try {
      const userId = parseId(req.params?.id, "user");
      const wasDeleted = await this.userService.delete(userId);

      if (!wasDeleted) {
        res.status(404).json({
          success: false,
          message: `User with ID ${userId} not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "User deleted successfully",
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        res.status(400).json({
          success: false,
          message: error.message,
        });
        return;
      }
      console.error("Error deleting user:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete user",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * POST /users/login - Authenticate user
   */
  async loginUser(req: Request<{}, {}, AuthRequest>, res: Response): Promise<void> {
    try {
      const { firstName, password } = req.body;

      if (!firstName || !password) {
        res.status(400).json({
          success: false,
          message: "Missing required fields: firstName and password",
        });
        return;
      }

      const authenticatedUser = await this.userService.authenticate(firstName, password);

      if (!authenticatedUser) {
        res.status(401).json({
          success: false,
          message: "Invalid username or password",
        });
        return;
      }

      const jwtToken = generateToken({
        id: authenticatedUser.id!,
        firstName: authenticatedUser.firstName,
        lastName: authenticatedUser.lastName,
      });

      res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          user: {
            id: authenticatedUser.id,
            firstName: authenticatedUser.firstName,
            lastName: authenticatedUser.lastName,
          },
          token: jwtToken,
        },
      });
    } catch (error) {
      console.error("Error during login:", error);
      res.status(500).json({
        success: false,
        message: "Login failed",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
