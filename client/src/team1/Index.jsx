import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";

import Layout from "./Layout";
import Home from "./Home";
import Example from "./Example";
import LessonListPage from "./pages/LessonListPage";
import LessonDetailPage from "./pages/LessonDetailPage";
import LessonCreatePage from "./pages/LessonCreatePage";
import LessonEditPage from "./pages/LessonEditPage";
import SchoolAdminPage from "./pages/SchoolAdminPage";
import CourseCreatePage from "./pages/CourseCreatePage";
import CourseListPage from "./pages/CourseListPage";
import TeacherCoursePage from "./pages/TeacherCoursePage";
import TeacherCourseSectionsPage from "./pages/TeacherCourseSectionsPage";
import StudentsPage from "./pages/StudentsPage";
import StudentInfoPage from "./pages/StudentInfoPage";
import StudentChatPage from "./pages/StudentChatPage";

const Index = () => {
  const { user } = useContext(UserContext);

  const username = user?.username || "";

  const role = username.includes("teacher")
    ? "teacher"
    : username.includes("admin")
    ? "admin"
    : "student";

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />

        {role === "teacher" && (
          <>
            <Route path="courses" element={<TeacherCoursePage />} />
            <Route
              path="courses/:course_id"
              element={<TeacherCourseSectionsPage />}
            />

            <Route
              path="courses/:course_id/:section_type"
              element={<LessonListPage />}
            />
            <Route
              path="courses/:course_id/:section_type/create"
              element={<LessonCreatePage />}
            />
            <Route
              path="courses/:course_id/:section_type/:lesson_id"
              element={<LessonDetailPage />}
            />
            <Route
              path="courses/:course_id/:section_type/:lesson_id/edit"
              element={<LessonEditPage />}
            />

            <Route path="students" element={<StudentsPage />} />
            <Route path="students/:student_id" element={<StudentInfoPage />} />
            <Route
              path="students/:student_id/chat"
              element={<StudentChatPage />}
            />
          </>
        )}

        {role === "admin" && (
          <>
            <Route path="example" element={<Example />} />
            <Route path="schools" element={<SchoolAdminPage />} />
            <Route
              path="schools/create"
              element={<div>School Create Page</div>}
            />
            <Route
              path="schools/:school_id"
              element={<div>School Detail Page</div>}
            />
            <Route
              path="schools/:school_id/edit"
              element={<div>School Edit Page</div>}
            />

            <Route path="courses" element={<CourseListPage />} />
            <Route path="courses/create" element={<CourseCreatePage />} />
            <Route
              path="courses/:course_id"
              element={<div>Course Detail Page</div>}
            />
            <Route
              path="courses/:course_id/edit"
              element={<div>Course Edit Page</div>}
            />
            <Route
              path="courses/:course_id/report"
              element={<div>Course Report Page</div>}
            />

            <Route path="categories" element={<div>Categories Page</div>} />
            <Route path="report" element={<div>School Report Page</div>} />
          </>
        )}

        <Route path="*" element={<Navigate to="/team1/" replace />} />
      </Route>
    </Routes>
  );
};

export default Index;