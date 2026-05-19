const SubmissionComment = require("../models/SubmissionComment");
const SubmissionRecord = require("../models/SubmissionRecord");
const LessonRecord = require("../models/LessonRecord");

const mockUsers = [
  { id: 1, first_name: "Админ", last_name: "А", family_name: "А", email: "admin@must.edu.mn", username: "admin@must.edu.mn", role_id: 1, role: "admin" },
  { id: 2, first_name: "Админ", last_name: "С", family_name: "С", email: "schooladmin@must.edu.mn", username: "schooladmin@must.edu.mn", role_id: 2, role: "schooladmin" },
  { id: 3, first_name: "Болд", last_name: "Багш", family_name: "С", email: "schoolteacher@must.edu.mn", username: "schoolteacher@must.edu.mn", role_id: 3, role: "teacher" },
  { id: 4, first_name: "Оюутан", last_name: "С", family_name: "С", email: "schoolstudent@must.edu.mn", username: "schoolstudent@must.edu.mn", role_id: 4, role: "student" },
  { id: 5, first_name: "Нэртэй", last_name: "Оюутан", family_name: "", email: "student2@must.edu.mn", username: "student2@must.edu.mn", role_id: 4, role: "student" },
  { id: 539, first_name: "Нэртэй", last_name: "Оюутан", family_name: "", email: "schoolstudent@must.edu.mn", username: "schoolstudent@must.edu.mn", role_id: 4, role: "student" },
];

const normalize = (doc) => {
  const item = doc?.toObject ? doc.toObject() : doc;

  if (!item) return item;

  return {
    ...item,
    id: item.id || item._id,
    submitted_at: item.submitted_at || item.created_at || item.createdAt,
    updated_at: item.updated_at || item.updatedAt,
  };
};

const getUserFromRequest = (req) => {
  const auth = req.headers.authorization || "";
  const token = auth.replace("Bearer ", "").trim();

  if (token.startsWith("team2-token-")) {
    const id = Number(token.replace("team2-token-", ""));
    return mockUsers.find((user) => Number(user.id) === id) || mockUsers[3];
  }

  return mockUsers[3];
};

const loginByEmail = async (req, res) => {
  const { email, password } = req.body;

  const user = mockUsers.find(
    (item) => String(item.email).toLowerCase() === String(email).toLowerCase()
  );

  if (!user || String(password) !== "123") {
    return res.status(401).json({
      success: false,
      message: "Имэйл эсвэл нууц үг буруу байна. Жишээ нууц үг: 123",
    });
  }

  return res.status(200).json({
    success: true,
    access_token: `team2-token-${user.id}`,
    refresh_token: `team2-refresh-${user.id}`,
    user,
  });
};

const getCurrentUser = async (req, res) => {
  return res.status(200).json(getUserFromRequest(req));
};

const getTeacherDashboardSummary = async (req, res) => {
  try {
    const role = req.query.role;

    if (!["teacher", "admin", "schooladmin", "school-admin"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Зөвхөн багш эсвэл админ dashboard summary харах эрхтэй.",
      });
    }

    const totalSubmissions = await SubmissionRecord.countDocuments();
    const gradedSubmissions = await SubmissionRecord.countDocuments({
      grade_point: { $ne: null },
    });
    const pendingSubmissions = await SubmissionRecord.countDocuments({
      grade_point: null,
    });

    const gradedRecords = await SubmissionRecord.find({
      grade_point: { $ne: null },
    });

    const averageGrade =
      gradedRecords.length > 0
        ? Math.round(
            gradedRecords.reduce(
              (sum, item) => sum + Number(item.grade_point || 0),
              0
            ) / gradedRecords.length
          )
        : 0;

    return res.status(200).json({
      success: true,
      message: "Team 2 teacher dashboard summary",
      data: {
        course_name: "F.ITM301 - Цахим сургалтын систем",
        total_submissions: totalSubmissions,
        graded_submissions: gradedSubmissions,
        pending_submissions: pendingSubmissions,
        average_grade: averageGrade,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getAllSubmissions = async (req, res) => {
  try {
    const submissions = await SubmissionRecord.find().sort({
      createdAt: -1,
      submitted_at: -1,
    });

    return res.status(200).json({
      success: true,
      message: "All submissions loaded successfully",
      count: submissions.length,
      data: submissions.map(normalize),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getCourseSubmissions = async (req, res) => {
  try {
    const { course_id } = req.params;

    const submissions = await SubmissionRecord.find({
      course_id: Number(course_id),
    }).sort({
      createdAt: -1,
      submitted_at: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Course submissions loaded successfully",
      count: submissions.length,
      data: submissions.map(normalize),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getStudentSubmissionHistory = async (req, res) => {
  try {
    const { user_id } = req.params;

    const submissions = await SubmissionRecord.find({
      user_id: Number(user_id),
    }).sort({
      createdAt: -1,
      submitted_at: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Student submission history",
      user_id: Number(user_id),
      count: submissions.length,
      data: submissions.map(normalize),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const createSubmission = async (req, res) => {
  try {
    const { course_id, lesson_id } = req.params;
    const payload = req.body;

    const normalizedLessonId = Number.isNaN(Number(lesson_id))
  ? String(lesson_id)
  : Number(lesson_id);

const newSubmission = await SubmissionRecord.create({
  course_id: Number(course_id),
  lesson_id: normalizedLessonId,
      user_id: Number(payload.user_id || 4),
      user_email: payload.user_email || "schoolstudent@must.edu.mn",
      student_name: payload.student_name || "Одоогийн хэрэглэгч",
      group_name: payload.group_name || "Team 2",
      title: payload.title || "Даалгавар",
      content: payload.content || "",
      file_url: payload.file_url || "",
      status: "Илгээсэн",
      grade_point: null,
      teacher_comment: "",
      submitted_at: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Submission MongoDB-д хадгалагдлаа",
      data: normalize(newSubmission),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const updateSubmission = async (req, res) => {
  try {
    const { submission_id } = req.params;
    const payload = { ...req.body };

    if (payload.grade_point !== undefined && payload.grade_point !== "") {
      payload.grade_point = Number(payload.grade_point);
      payload.status = "Шалгасан";
    }

    const updatedSubmission = await SubmissionRecord.findByIdAndUpdate(
      submission_id,
      payload,
      { new: true }
    );

    if (!updatedSubmission) {
      return res.status(404).json({
        success: false,
        message: "Submission олдсонгүй",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Submission шинэчлэгдлээ",
      data: normalize(updatedSubmission),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const createSubmissionComment = async (req, res) => {
  try {
    const { submission_id, teacher_id, comment, role } = req.body;

    if (role && !["teacher", "admin", "schooladmin", "school-admin"].includes(role)) {
      return res.status(403).json({
        success: false,
        message: "Зөвхөн багш эсвэл админ comment бичих эрхтэй.",
      });
    }

    if (!submission_id || !teacher_id || !comment || String(comment).trim() === "") {
      return res.status(400).json({
        success: false,
        message: "submission_id, teacher_id, comment шаардлагатай.",
      });
    }

    const newComment = await SubmissionComment.create({
      submission_id,
      teacher_id,
      teacher_role: role || "teacher",
      comment,
    });

    return res.status(201).json({
      success: true,
      message: "Teacher comment saved successfully",
      data: newComment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getLessonSubmissions = async (req, res) => {
  try {
    const { course_id, lesson_id } = req.params;

    const normalizedLessonId = Number.isNaN(Number(lesson_id))
  ? String(lesson_id)
  : Number(lesson_id);

const submissions = await SubmissionRecord.find({
  course_id: Number(course_id),
  lesson_id: normalizedLessonId,
}).sort({
  createdAt: -1,
  submitted_at: -1,
});

    return res.status(200).json({
      success: true,
      message: "Lesson submissions loaded successfully",
      count: submissions.length,
      data: submissions.map(normalize),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};
const createCourseLesson = async (req, res) => {
  try {
    const { course_id } = req.params;
    const { teacher_id, teacher_name, title, type, content, point, is_attendable } = req.body;

    if (!title || String(title).trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Сэдвийн нэр шаардлагатай.",
      });
    }

    const lesson = await LessonRecord.create({
      course_id: Number(course_id),
      teacher_id: Number(teacher_id || 3),
      teacher_name: teacher_name || "Болд Багш",
      title,
      type: type || "Лекц",
      content: content || "",
      point: Number(point || 0),
      is_attendable: Boolean(is_attendable),
    });

    return res.status(201).json({
      success: true,
      message: "Сэдэв MongoDB-д амжилттай хадгалагдлаа.",
      data: lesson,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

const getCourseLessons = async (req, res) => {
  try {
    const { course_id } = req.params;

    const lessons = await LessonRecord.find({
      course_id: Number(course_id),
    }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      message: "Course lessons loaded successfully",
      count: lessons.length,
      data: lessons,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  loginByEmail,
  getCurrentUser,
  getTeacherDashboardSummary,
  getAllSubmissions,
  getCourseSubmissions,
  getStudentSubmissionHistory,
  createSubmission,
  updateSubmission,
  createSubmissionComment,
  createCourseLesson,
  getCourseLessons,
  getLessonSubmissions,
};