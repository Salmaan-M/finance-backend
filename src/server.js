require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const rateLimit = require("express-rate-limit"); 

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rate Limiter (for auth routes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: {
    success: false,
    message: "Too many requests, please try again later"
  }
});

// DB connection (skip during tests to keep tests deterministic)
if (process.env.NODE_ENV !== "test") {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));
}

// Routes
app.use("/api/auth", limiter, require("./routes/authRoutes")); // ✅ applied here
app.use("/api/records", require("./routes/recordRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

// Server
if (process.env.NODE_ENV !== "test") {
  app.listen(5000, () => console.log("Server running"));
}

module.exports=app;