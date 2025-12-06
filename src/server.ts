import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";

// Import configuration
import { validateEnv } from "./config/env";
import { connectDB } from "./config/database";
import { apiRateLimit } from "./config/rateLimits";

// Import middleware
import { errorHandler } from "./middlewares/errorHandler";

// Import API routes
import userRoutes from "./routes/userRoutes";
import productRoutes from "./routes/productRoutes";
import orderRoutes from "./routes/orderRoutes";

dotenv.config();
validateEnv();

const app = express();
const serverPort: number = parseInt(process.env.PORT || "3000", 10);
const isProduction = process.env.NODE_ENV === "production";
const isTesting = process.env.NODE_ENV === "test";

// Configure middleware stack
app.use(apiRateLimit);
app.use(express.json());

const httpLogFormat = isProduction ? "combined" : "dev";
app.use(morgan(httpLogFormat));

// Register API endpoints
const API_BASE = "/api";
app.use(`${API_BASE}/users`, userRoutes);
app.use(`${API_BASE}/products`, productRoutes);
app.use(`${API_BASE}/orders`, orderRoutes);

// Health check endpoint
app.get("/", (_req, res) => {
  res.status(200).json({ status: "API is running", timestamp: new Date() });
});

// Error handling (must be registered last)
app.use(errorHandler);

// Application startup
const startServer = async (): Promise<void> => {
  try {
    if (!isTesting) {
      await connectDB();
    }

    const server = app.listen(serverPort, "0.0.0.0", () => {
      const environment = isTesting ? "test" : "production";
      console.log(`✓ Server is running in ${environment} mode on port ${serverPort}`);
    });

    server.on("error", (err: any) => {
      console.error("Server error:", err);
      process.exit(1);
    });
  } catch (startupError) {
    console.error("Failed to start server:", startupError);
    process.exit(1);
  }
};

// Start the server immediately
startServer();

export default app;
