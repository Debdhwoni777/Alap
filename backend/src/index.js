import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import http from "http";
import passport from "passport";

import { Env } from "./config/env.config.js";
import { asyncHandler } from "./middlewares/asyncHandler.middleware.js";
import { HTTP_STATUS } from "./config/http.config.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";
import connectDatabase from "./config/database.config.js";
import { initializeSocket } from "./lib/socket.js";
import routes from "./routes/index.js";

import "./config/passport.config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
initializeSocket(server);

// Middlewares
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

app.use(
  cors({
    origin: Env.FRONTEND_ORIGIN,
    credentials: true,
  })
);

app.use(passport.initialize());

// Health Check
app.get(
  "/health",
  asyncHandler(async (req, res) => {
    res.status(HTTP_STATUS.OK).json({
      message: "Server is healthy",
      status: "OK",
    });
  })
);

// Routes
app.use("/api", routes);

// Serve Frontend in Production
if (Env.NODE_ENV === "production") {
  const clientPath = path.resolve(__dirname, "../../client/dist");

  app.use(express.static(clientPath));

  app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientPath, "index.html"));
  });
}

// Error Handler
app.use(errorHandler);

// Start Server
server.listen(Env.PORT, async () => {
  await connectDatabase();
  console.log(
    `🚀 Server running on port ${Env.PORT} in ${Env.NODE_ENV} mode`
  );
});