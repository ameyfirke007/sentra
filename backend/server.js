const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config({ override: true });

const app = express();

app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://sentra-zwhp.vercel.app",
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
].filter(Boolean);

// The frontend is deployed on Vercel. Preview deployments receive a unique
// hostname, so accept only this project's Vercel production and preview URLs
// instead of disabling CORS for every external origin.
const sentraFrontendVercelOrigin =
  /^https:\/\/sentra-zwhp(?:-[a-z0-9-]+)?-ameyfirke007s-projects\.vercel\.app$/;

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (
        allowedOrigins.includes(normalized) ||
        sentraFrontendVercelOrigin.test(normalized) ||
        normalized.startsWith("http://localhost:") ||
        normalized.startsWith("http://127.0.0.1:")
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);

app.use(cookieParser());


const path = require("path");

const authRoutes = require("./routes/authRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const awarenessRoutes = require("./routes/awarenessRoutes");

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

let dbPromise = null;
const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbPromise) {
    dbPromise = mongoose
      .connect(process.env.MONGO_URI, { dbName: "sentra" })
      .catch((err) => {
        dbPromise = null;
        throw err;
      });
  }
  return dbPromise;
};

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: "Database connection failed" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/awareness", awarenessRoutes);

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("FATAL: Missing MONGO_URI or JWT_SECRET in environment");
  process.exit(1);
}

connectDB().catch((error) => {
  console.error("MongoDB connection failed:", error.message);
});


app.get("/", (req, res) => {
  res.json({
    message: "Sentra Backend is running",
  });
});


const PORT = process.env.PORT || 5000;

app.get("/api/upload/test", (req, res) => {
  res.json({
    message: "Upload routes are working"
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Sentra Backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
