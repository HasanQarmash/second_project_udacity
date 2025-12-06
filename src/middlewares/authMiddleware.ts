import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

const AUTH_TOKEN_SECRET = process.env.JWT_SECRET;

/**
 * Authentication middleware to verify JWT tokens
 * Attaches decoded user data to request object
 */
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Missing or invalid authorization header",
      });
      return;
    }

    const extractedToken = authorizationHeader.substring(7);

    if (!extractedToken) {
      res.status(401).json({
        success: false,
        message: "No token provided",
      });
      return;
    }

    if (!AUTH_TOKEN_SECRET) {
      console.error("JWT_SECRET environment variable is not configured");
      res.status(500).json({
        success: false,
        message: "Server authentication configuration error",
      });
      return;
    }

    try {
      const decodedPayload = jwt.verify(extractedToken, AUTH_TOKEN_SECRET) as JwtPayload;
      (req as any).user = decodedPayload;
      next();
    } catch (tokenError) {
      const isExpired = tokenError instanceof jwt.TokenExpiredError;
      const errorMessage = isExpired ? "Token has expired" : "Invalid token";

      res.status(401).json({
        success: false,
        message: errorMessage,
      });
    }
  } catch (middlewareError) {
    console.error("Authentication middleware error:", middlewareError);
    res.status(500).json({
      success: false,
      message: "Authentication error occurred",
    });
  }
};

