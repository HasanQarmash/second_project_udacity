import { Request, Response, NextFunction } from "express";

export const validateUserInput = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, password } = req.body;

    // Check if body exists
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ success: false, message: "Request body is required and must be JSON" });
    }

    // Validate required fields
    if (!firstName || typeof firstName !== 'string' || firstName.trim() === '') {
      return res.status(400).json({ success: false, message: "firstName is required and must be a non-empty string" });
    }

    if (!lastName || typeof lastName !== 'string' || lastName.trim() === '') {
      return res.status(400).json({ success: false, message: "lastName is required and must be a non-empty string" });
    }

    if (!password || typeof password !== 'string') {
      return res.status(400).json({ success: false, message: "password is required and must be a string" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters long" });
    }

    next();
  } catch (error) {
    res.status(400).json({ success: false, message: "Validation error", error: error instanceof Error ? error.message : "Unknown error" });
  }
};

