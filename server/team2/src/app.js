const express = require("express");
const cors = require("cors");

const team2Routes = require("./routes/team2Routes");

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json());
if (process.env.NODE_ENV !== "test");

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Team 2 Assignment 3 Backend API",
    endpoints: [
      "POST /api/team2/token/email",
      "GET /api/team2/users/me",
      "GET /api/team2/teacher/dashboard-summary?role=teacher",
      "GET /api/team2/submissions",
      "GET /api/team2/courses/:course_id/submissions",
      "GET /api/team2/courses/:course_id/lessons/:lesson_id/submissions",
      "POST /api/team2/courses/:course_id/lessons/:lesson_id/submissions",
      "PUT /api/team2/courses/:course_id/lessons/:lesson_id/submissions/:submission_id",
      "POST /api/team2/submission-comments"
    ]
  });
});

app.get("/api/team2/health", (req, res) => res.json({ success: true, message: "Team 2 API is running" }));
app.use("/api/team2", team2Routes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `${req.method} ${req.originalUrl} зам олдсонгүй` });
});

app.use((error, req, res, next) => {
  res.status(500).json({ success: false, message: "Server error", error: error.message });
});

module.exports = app;
