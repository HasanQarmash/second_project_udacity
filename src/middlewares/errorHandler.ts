import { Request, Response, NextFunction } from "express";
import { ValidationError } from "../utils/validators";

const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Centralized error handling middleware
 * Processes all errors and returns appropriate HTTP responses
 * Must be added as the last middleware in the application
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error("Request error occurred:", {
    message: error.message,
    name: error.name,
    stack: error.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  let statusCode = 500;
  let responseBody: any = {
    success: false,
    message: "An error occurred while processing your request",
  };

  // Handle validation errors
  if (error instanceof ValidationError) {
    statusCode = 400;
    responseBody = {
      success: false,
      message: error.message,
      errorType: "ValidationError",
    };
  }
  // Handle JWT errors
  else if (error.name === "JsonWebTokenError") {
    statusCode = 401;
    responseBody = {
      success: false,
      message: "Authentication failed due to invalid token",
      errorType: "InvalidTokenError",
    };
  }
  // Handle token expiration
  else if (error.name === "TokenExpiredError") {
    statusCode = 401;
    responseBody = {
      success: false,
      message: "Your session has expired, please login again",
      errorType: "TokenExpiredError",
    };
  }
  // Handle database errors
  else if ((error as any).code === "ECONNREFUSED") {
    statusCode = 503;
    responseBody = {
      success: false,
      message: "Database service is temporarily unavailable",
      errorType: "DatabaseError",
    };
  }

  // Include error details in development mode only
  if (isDevelopment) {
    responseBody.details = {
      errorMessage: error.message,
      errorStack: error.stack,
    };
  }

  res.status(statusCode).json(responseBody);
};

/**
 * Higher-order function to wrap async route handlers
 * Catches errors in async functions and passes them to error handler
 */
export const asyncErrorHandler = (
  handlerFn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handlerFn(req, res, next)).catch((error) => {
      next(error);
    });
  };
};

