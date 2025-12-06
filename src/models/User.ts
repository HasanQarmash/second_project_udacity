import { Pool } from "pg";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

export interface IUser {
  id?: number;
  firstName: string;
  lastName: string;
  password: string;
}

/**
 * UserModel class handles all database operations for users
 * Implements secure password handling and authentication
 */
export class User {
  private readonly secretPepper: string = process.env.BCRYPT_PASSWORD || "";
  private readonly hashingSaltRounds: number = parseInt(
    process.env.SALT_ROUNDS || "10",
    10
  );

  constructor(private dbPool: Pool) { }

  /**
   * Hash password with salt and pepper for security
   */
  private async secureHashPassword(rawPassword: string): Promise<string> {
    const pepperPassword = rawPassword + this.secretPepper;
    const generatedSalt = await bcrypt.genSalt(this.hashingSaltRounds);
    const hashedPassword = await bcrypt.hash(pepperPassword, generatedSalt);
    return hashedPassword;
  }

  /**
   * Verify password against stored hash
   */
  private async verifyPassword(
    rawPassword: string,
    storedHash: string
  ): Promise<boolean> {
    const pepperPassword = rawPassword + this.secretPepper;
    return await bcrypt.compare(pepperPassword, storedHash);
  }

  /**
   * Retrieve all users from the database
   */
  async getAll(): Promise<IUser[]> {
    try {
      const getAllUsersQuery = `
        SELECT id, "firstName", "lastName", "password"
        FROM users
        ORDER BY id ASC
      `;
      const queryResult = await this.dbPool.query(getAllUsersQuery);
      return queryResult.rows;
    } catch (queryError) {
      console.error("Error fetching users:", queryError);
      throw queryError;
    }
  }

  /**
   * Retrieve user by unique identifier
   */
  async getById(userId: number): Promise<IUser | null> {
    try {
      const getUserQuery = `
        SELECT id, "firstName", "lastName", "password"
        FROM users
        WHERE id = $1
      `;
      const queryResult = await this.dbPool.query(getUserQuery, [userId]);
      return queryResult.rows[0] || null;
    } catch (queryError) {
      console.error(`Error fetching user ${userId}:`, queryError);
      throw queryError;
    }
  }

  /**
   * Create new user with encrypted password
   */
  async create(userData: IUser): Promise<IUser> {
    try {
      const encryptedPassword = await this.secureHashPassword(userData.password);
      const createUserQuery = `
        INSERT INTO users ("firstName", "lastName", "password")
        VALUES ($1, $2, $3)
        RETURNING id, "firstName", "lastName", "password"
      `;
      const queryResult = await this.dbPool.query(createUserQuery, [
        userData.firstName,
        userData.lastName,
        encryptedPassword,
      ]);
      return queryResult.rows[0];
    } catch (queryError) {
      console.error("Error creating user:", queryError);
      throw queryError;
    }
  }

  /**
   * Update existing user information
   */
  async update(userId: number, userData: IUser): Promise<IUser | null> {
    try {
      const encryptedPassword = await this.secureHashPassword(userData.password);
      const updateUserQuery = `
        UPDATE users
        SET "firstName" = $1,
            "lastName" = $2,
            "password" = $3
        WHERE id = $4
        RETURNING id, "firstName", "lastName", "password"
      `;
      const queryResult = await this.dbPool.query(updateUserQuery, [
        userData.firstName,
        userData.lastName,
        encryptedPassword,
        userId,
      ]);
      return queryResult.rows[0] || null;
    } catch (queryError) {
      console.error(`Error updating user ${userId}:`, queryError);
      throw queryError;
    }
  }

  /**
   * Delete user from database
   */
  async delete(userId: number): Promise<boolean> {
    try {
      const deleteUserQuery = "DELETE FROM users WHERE id = $1";
      const queryResult = await this.dbPool.query(deleteUserQuery, [userId]);
      return queryResult.rowCount !== null && queryResult.rowCount > 0;
    } catch (queryError) {
      console.error(`Error deleting user ${userId}:`, queryError);
      throw queryError;
    }
  }

  /**
   * Authenticate user by verifying password
   */
  async authenticate(
    userFirstName: string,
    userPassword: string
  ): Promise<IUser | null> {
    try {
      const findUserQuery = `
        SELECT id, "firstName", "lastName", "password"
        FROM users
        WHERE "firstName" = $1
      `;
      const queryResult = await this.dbPool.query(findUserQuery, [
        userFirstName,
      ]);

      const foundUser = queryResult.rows[0];

      if (foundUser && (await this.verifyPassword(userPassword, foundUser.password))) {
        return foundUser;
      }
      return null;
    } catch (queryError) {
      console.error("Error authenticating user:", queryError);
      throw queryError;
    }
  }
}
