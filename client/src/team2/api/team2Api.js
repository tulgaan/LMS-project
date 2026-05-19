const BASE_URL = import.meta.env.VITE_TEAM2_BACKEND_URL || "http://localhost:5002/api/team2";
const TEAM2_BACKEND_URL = BASE_URL;

export const sampleCourses = [
  {
    id: 101,
    name: "Веб систем ба технологи",
    code: "F.ITM301",
    teacher: "Т. Золбоо",
    semester: "2025-2026 хавар",
    description: "Веб системийн frontend, routing, API холболт болон хэрэглэгчийн эрхийн ажиллагаа.",
  },
  {
    id: 102,
    name: "Программ хангамжийн зохиомж",
    code: "F.ITM302",
    teacher: "Б. Анужин",
    semester: "2025-2026 хавар",
    description: "UI/UX, системийн загварчлал, хэрэглэгчийн урсгал болон тайлангийн дэлгэцүүд.",
  },
  {
    id: 103,
    name: "Өгөгдлийн сангийн үндэс",
    code: "F.ITM203",
    teacher: "Д. Мөнхзаяа",
    semester: "2025-2026 хавар",
    description: "ERD, table relationship, query design болон өгөгдлийн бүтэц.",
  },
];

export const sampleCourse = sampleCourses[0];

export const sampleLessons = [
  { id: 1, course_id: 101, name: "Лекц 1: HTML/CSS үндэс", type: "Лекц", point: 0, due_date: "2026-04-18", is_attendable: true },
  { id: 2, course_id: 101, name: "Лаб 2: React Router", type: "Лаборатори", point: 10, due_date: "2026-04-24", is_attendable: true },
  { id: 3, course_id: 101, name: "Бие даалт 2: Frontend хөгжүүлэлт", type: "Даалгавар", point: 20, due_date: "2026-05-03", is_attendable: false },
  { id: 4, course_id: 101, name: "Лаб 6: API холболт", type: "Лаборатори", point: 10, due_date: "2026-05-08", is_attendable: true },
  { id: 8, course_id: 102, name: "UI prototype review", type: "Даалгавар", point: 15, due_date: "2026-05-05", is_attendable: false },
  { id: 11, course_id: 103, name: "ERD загвар гаргах", type: "Даалгавар", point: 15, due_date: "2026-05-10", is_attendable: false },
];

export const sampleSubmissions = [
  {
    id: 502,
    course_id: 101,
    lesson_id: 3,
    user_id: 4,
    user_email: "schoolstudent@must.edu.mn",
    student_name: "Оюутан С",
    group_name: "Team 2",
    title: "Бие даалт 2 frontend хувилбар",
    content: "Даалгаврын хэсгийн хуудас, routing болон role-based UI-г хийж гүйцэтгэсэн.",
    file_url: "https://gitlab.com/itm301lms/lms-w6.git",
    status: "Шалгасан",
    grade_point: 18,
    teacher_comment: "Хуудасны бүтэц зөв, хэрэглэгчийн эрхийн ялгаа сайн туссан.",
    submitted_at: "2026-04-28 21:00",
    updated_at: "2026-04-28 21:10",
  },
  {
    id: 503,
    course_id: 101,
    lesson_id: 3,
    user_id: 5,
    user_email: "student2@must.edu.mn",
    student_name: "Бат-Эрдэнэ",
    group_name: "Team 2",
    title: "Submission create page",
    content: "Даалгавар илгээх form болон validation хийсэн.",
    file_url: "https://example.com/submission.zip",
    status: "Илгээсэн",
    grade_point: null,
    teacher_comment: "",
    submitted_at: "2026-04-27 18:30",
    updated_at: "2026-04-27 18:30",
  },
  {
    id: 504,
    course_id: 101,
    lesson_id: 2,
    user_id: 4,
    user_email: "schoolstudent@must.edu.mn",
    student_name: "Оюутан С",
    group_name: "Team 2",
    title: "React Router дасгал",
    content: "Nested route ашигласан жишээ.",
    file_url: "",
    status: "Засах боломжтой",
    grade_point: null,
    teacher_comment: "",
    submitted_at: "2026-04-25 10:12",
    updated_at: "2026-04-25 10:12",
  },
];

const readJson = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const request = async (path, options = {}) => {
  const token = localStorage.getItem("access_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await readJson(response);

  if (!response.ok) {
    const message = data?.message || data?.code || `${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return data;
};

export const detectRole = (user) => {
  const values = [user?.role?.name, user?.role_name, user?.role, user?.type, user?.email, user?.username]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (values.includes("schoolteacher") || values.includes("teacher") || values.includes("багш")) return "teacher";
  if (values.includes("schoolstudent") || values.includes("student") || values.includes("оюутан")) return "student";
  if (values.includes("schooladmin")) return "school-admin";
  if (values.includes("admin") || user?.role_id === 1) return "admin";
  if (user?.role_id === 3) return "teacher";
  if (user?.role_id === 4) return "student";
  return "student";
};

export const roleLabel = (role) => ({
  admin: "Системийн админ",
  "school-admin": "Сургуулийн админ",
  teacher: "Багш",
  student: "Оюутан",
}[role] || "Оюутан");

export const canReview = (role) => ["teacher", "admin", "school-admin"].includes(role);
export const canSubmit = (role) => role === "student";

export const loginByEmail = async ({ email, password, push_token = "" }) => {
  const data = await request("/token/email", {
    method: "POST",
    body: JSON.stringify({ email, password, push_token }),
  });

  if (!data?.access_token) throw new Error(data?.message || "Access token ирсэнгүй");
  localStorage.setItem("access_token", data.access_token);
  if (data.refresh_token) localStorage.setItem("refresh_token", data.refresh_token);

  const me = await getCurrentUser();
  return { token: data, user: me, role: detectRole(me) };
};

export const getCurrentUser = () => request("/users/me");

export const logout = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

let submissionCache = [];

const normalizeSubmission = (item = {}) => ({
  ...item,
  id: item.id || item._id,
  submitted_at: item.submitted_at || item.created_at || item.createdAt,
  updated_at: item.updated_at || item.updatedAt,
});

const normalizeSubmissionList = (rows = []) => {
  const normalized = rows.map(normalizeSubmission);
  submissionCache = normalized;
  return normalized;
};

export const getCourseById = (courseId) => sampleCourses.find((course) => String(course.id) === String(courseId)) || sampleCourses[0];
export const getLessonsByCourse = (courseId) => sampleLessons.filter((lesson) => String(lesson.course_id) === String(courseId));
export const getLessonById = (lessonId) => sampleLessons.find((lesson) => String(lesson.id) === String(lessonId));

const belongsToCurrentUser = (submission, user) => {
  if (!user) return false;
  return String(submission.user_id) === String(user.id) || String(submission.user_email || "").toLowerCase() === String(user.email || user.username || "").toLowerCase();
};

export const filterSubmissionsByRole = (items, role, user) => {
  if (canReview(role)) return items;
  return items.filter((item) => belongsToCurrentUser(item, user));
};

export const submissionApi = {
  async listCourseSubmissions(courseId, { role, user } = {}) {
    try {
      const data = await request(`/courses/${courseId}/submissions`);
      const rows = normalizeSubmissionList(Array.isArray(data) ? data : data?.data || data?.items || []);
      return { data: filterSubmissionsByRole(rows, role, user), source: "api" };
    } catch (error) {
      console.error("Team2 backend алдаа:", error.message);
      return { data: [], source: "api-error", error: error.message };
    }
  },

  async listLessonSubmissions(courseId, lessonId, { role, user } = {}) {
    try {
      const data = await request(`/courses/${courseId}/lessons/${lessonId}/submissions`);
      const rows = normalizeSubmissionList(Array.isArray(data) ? data : data?.data || data?.items || []);
      return { data: filterSubmissionsByRole(rows, role, user), source: "api" };
    } catch (error) {
      console.error("Team2 backend алдаа:", error.message);
      return { data: [], source: "api-error", error: error.message };
    }
  },

  async createSubmission(courseId, lessonId, payload) {
    try {
      const data = await request(`/courses/${courseId}/lessons/${lessonId}/submissions`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const item = normalizeSubmission(data?.data || data);
      submissionCache = [item, ...submissionCache.filter((x) => String(x.id) !== String(item.id))];
      return { data: item, source: "api" };
    } catch (error) {
      console.error("Team2 create submission алдаа:", error.message);
      throw error;
    }
  },

  async updateSubmission(courseId, lessonId, submissionId, payload) {
    try {
      const data = await request(`/courses/${courseId}/lessons/${lessonId}/submissions/${submissionId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      const item = normalizeSubmission(data?.data || data);
      submissionCache = submissionCache.map((x) => String(x.id) === String(item.id) ? item : x);
      return { data: item, source: "api" };
    } catch (error) {
      console.error("Team2 update submission алдаа:", error.message);
      throw error;
    }
  },

  getLocalById(submissionId) {
    return submissionCache.find((x) => String(x.id) === String(submissionId));
  },
};

const readTeam2Json = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export const team2Assignment3Api = {
  async getTeacherDashboardSummary(role = "teacher") {
    const response = await fetch(`${TEAM2_BACKEND_URL}/teacher/dashboard-summary?role=${encodeURIComponent(role)}`);
    const data = await readTeam2Json(response);
    if (!response.ok) throw new Error(data?.message || "Dashboard summary авахад алдаа гарлаа");
    return data;
  },

  async getStudentSubmissionHistory(userId) {
    const response = await fetch(`${TEAM2_BACKEND_URL}/users/${userId}/submission-history`);
    const data = await readTeam2Json(response);
    if (!response.ok) throw new Error(data?.message || "Submission history авахад алдаа гарлаа");
    return data;
  },

  async createSubmissionComment(payload) {
    const response = await fetch(`${TEAM2_BACKEND_URL}/submission-comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await readTeam2Json(response);
    if (!response.ok) throw new Error(data?.message || "Comment хадгалахад алдаа гарлаа");
    return data;
  },
};
const normalizeLesson = (item = {}) => ({
  ...item,
  id: item.id || item._id,
  name: item.name || item.title,
  title: item.title || item.name,
  created_at: item.created_at || item.createdAt,
  updated_at: item.updated_at || item.updatedAt,
});

export const lessonApi = {
  async listCourseLessons(courseId) {
    try {
      const data = await request(`/courses/${courseId}/lessons`);
      const rows = Array.isArray(data) ? data : data?.data || [];
      return {
        data: rows.map(normalizeLesson),
        source: "api",
      };
    } catch (error) {
      console.error("Team2 lesson list алдаа:", error.message);
      return {
        data: getLessonsByCourse(courseId),
        source: "fallback",
        error: error.message,
      };
    }
  },

  async createCourseLesson(courseId, payload) {
    const data = await request(`/courses/${courseId}/lessons`, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    return {
      data: normalizeLesson(data?.data || data),
      source: "api",
    };
  },
};