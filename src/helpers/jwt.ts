import jwt, { SignOptions } from "jsonwebtoken";

const TOKEN_SECRET = process.env.JWT_SECRET!;
const DEFAULT_EXPIRATION = "1h";

/**
 * Generate JWT token for authenticated user
 * @param payload User data to encode in token
 * @returns Signed JWT token
 */
export const generateToken = <T extends object>(payload: T): string => {
  const expirationTime = (process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRATION) as `${number}${"d" | "h" | "m" | "s"}`;
  const tokenOptions: SignOptions = {
    expiresIn: expirationTime,
    algorithm: "HS256",
  };

  const signedToken = jwt.sign(payload, TOKEN_SECRET, tokenOptions);
  return signedToken;
};

/**
 * Verify and decode JWT token
 * @param token Token string to verify
 * @returns Decoded token payload
 */
export const verifyToken = <T extends object>(token: string): T => {
  try {
    const decoded = jwt.verify(token, TOKEN_SECRET) as T;
    return decoded;
  } catch (error) {
    throw new Error(`Token verification failed: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
};


