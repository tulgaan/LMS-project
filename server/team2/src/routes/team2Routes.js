const express = require("express");

const {
  loginByEmail,
  getCurrentUser,
  getTeacherDashboardSummary,
  getAllSubmissions,
  getCourseSubmissions,
  getStudentSubmissionHistory,
  createSubmission,
  updateSubmission,
  createSubmissionComment,
  getLessonSubmissions,
  createCourseLesson,
getCourseLessons,
} = require("../controllers/team2Controller");

const router = express.Router();

// Local mock login. Ингэснээр todu.mn CORS хэрэггүй болно. Нууц үг: 123
router.post("/token/email", loginByEmail);
router.get("/users/me", getCurrentUser);

router.get("/teacher/dashboard-summary", getTeacherDashboardSummary);
router.get("/submissions", getAllSubmissions);
router.get("/courses/:course_id/submissions", getCourseSubmissions);
router.get("/users/:user_id/submission-history", getStudentSubmissionHistory);
router.post("/submission-comments", createSubmissionComment);

router.get("/courses/:course_id/lessons", getCourseLessons);
router.post("/courses/:course_id/lessons", createCourseLesson);
router.get("/courses/:course_id/lessons/:lesson_id/submissions", getLessonSubmissions);
router.post("/courses/:course_id/lessons/:lesson_id/submissions", createSubmission);
router.put("/courses/:course_id/lessons/:lesson_id/submissions/:submission_id", updateSubmission);

module.exports = router;
