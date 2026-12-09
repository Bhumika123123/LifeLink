/**
 * The Express application (routes + middleware). server.js connects to MongoDB and starts it.
 */
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import express from "express";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import hospitalRoutes from "./routes/hospitalRoutes.js";
import emergencyRoutes from "./routes/emergencyRoutes.js";
import donationRoutes from "./routes/donationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { publicStats } from "./controllers/hospitalController.js";
import { notFound, errorHandler } from "./middleware/error.js";
import ApiError from "./utils/ApiError.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

/* ---------------------------------------------------------------
   CORS - only the React dev server (and any origins listed in
   CLIENT_URL) may call the API from a browser.
---------------------------------------------------------------- */
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow same-origin / server-to-server calls (no Origin header) and listed origins.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, `CORS blocked for origin ${origin}. Add it to CLIENT_URL in server/.env`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

// Uploaded profile photos
app.use("/uploads", express.static(path.join(__dirname, "uploads"), { maxAge: "7d" }));

/* ---------------------------- API ---------------------------- */
app.get("/api/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));
app.get("/api/stats", publicStats);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", notFound);

/* ---------------------------------------------------------------
   Production: serve the built React app (client/dist) from Express
   so the whole MERN app runs on one port.
---------------------------------------------------------------- */
const clientDist = path.join(__dirname, "../client/dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.use(errorHandler);

export default app;
