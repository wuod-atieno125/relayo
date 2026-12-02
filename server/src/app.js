
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import authRoutes from "./modules/auth/auth.routes.js";

const app = express();

// Global middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Register authentication routes
app.use("/api/v1/auth", authRoutes);

// Health check endpoint
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Relayo API is running",
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const requestedStatus = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(requestedStatus) &&
    requestedStatus >= 400 &&
    requestedStatus <= 599
      ? requestedStatus
      : 500;
  if (statusCode >= 500) {
    console.error("Request failed", {
      method: req.method,
      path: req.originalUrl,
      statusCode,
      name: error.name,
      code: error.code,
      message: error.message,
      stack: error.stack,
    });
  }

  const message =
    statusCode >= 500
      ? "An unexpected server error occurred."
      : error.type === "entity.parse.failed"
        ? "Malformed JSON request body."
        : statusCode === 413
          ? "Request body is too large."
          : error.message || "Invalid request.";
  const code =
    error.apiCode ||
    (error.type === "entity.parse.failed"
      ? "MALFORMED_JSON"
      : statusCode === 413
        ? "PAYLOAD_TOO_LARGE"
        : statusCode === 400
          ? "BAD_REQUEST"
          : statusCode === 401
            ? "AUTHENTICATION_FAILED"
            : statusCode === 403
              ? "FORBIDDEN"
              : statusCode === 404
                ? "NOT_FOUND"
                : statusCode === 409
                  ? "CONFLICT"
                  : statusCode === 429
                    ? "TOO_MANY_REQUESTS"
                    : statusCode === 503
                      ? "SERVICE_UNAVAILABLE"
                      : statusCode >= 500
                        ? "INTERNAL_SERVER_ERROR"
                        : "REQUEST_ERROR");

  return res.status(statusCode).json({
    success: false,
    code,
    message,
  });
});

export default app;
