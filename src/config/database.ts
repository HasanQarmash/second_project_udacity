import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const currentEnvironment = process.env.NODE_ENV || "development";
const databaseName =
  currentEnvironment === "test" ? process.env.TEST_DB_NAME! : process.env.DB_NAME!;

/**
 * PostgreSQL connection pool configuration
 */
const connectionPool = new Pool({
  host: process.env.DB_HOST!,
  port: parseInt(process.env.DB_PORT || "5432", 10),
  user: process.env.DB_USER!,
  password: process.env.DB_PASSWORD!,
  database: databaseName,
});

/**
 * Establish and verify database connection
 */
export const connectDB = async (): Promise<void> => {
  const maxRetries = 3;
  let attempts = 0;

  while (attempts < maxRetries) {
    try {
      const client = await connectionPool.connect();
      console.log(
        `✓ Database connection established to "${databaseName}" successfully`
      );
      client.release();
      return;
    } catch (connectionError) {
      attempts++;
      console.error(
        `✗ Database connection attempt ${attempts}/${maxRetries} failed:`,
        connectionError instanceof Error ? connectionError.message : connectionError
      );

      if (attempts < maxRetries) {
        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } else {
        console.error(
          `✗ Failed to connect to database after ${maxRetries} attempts`
        );
        process.exit(1);
      }
    }
  }
};

export default connectionPool;


