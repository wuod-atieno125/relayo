
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Relayo API running on port http://localhost:${PORT}`);
});

// Handle server errors
server.on("error", (error) => {
  console.error("Server startup error:", error.message);
  process.exit(1);
});

// Graceful shutdown
const shutdown = () => {
  console.log("Shutting down Relayo API...");

  server.close(() => {
    console.log("Relayo API server closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
