import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./Layout";
import Dashboard from "./pages/Dashboard";
import LoginPage from "./pages/LoginPage";
import CourseDetail from "./pages/CourseDetail";
import SubmissionList from "./pages/SubmissionList";
import SubmissionForm from "./pages/SubmissionForm";
import Assignment3Endpoints from "./pages/Assignment3Endpoints";
import ProtectedRoute from "./components/ProtectedRoute";
import { Team2AuthProvider } from "./components/Team2Auth";

const Index = () => {
  return (
    <Team2AuthProvider>
      <Routes>
        <Route path="" element={<Layout />}>
          <Route index element={<LoginPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="courses/:courseId" element={<ProtectedRoute><CourseDetail /></ProtectedRoute>} />
          <Route path="assignment3-endpoints" element={<ProtectedRoute><Assignment3Endpoints /></ProtectedRoute>} />
          <Route path="courses/:courseId/submissions" element={<ProtectedRoute><SubmissionList /></ProtectedRoute>} />
          <Route path="courses/:courseId/lessons/:lessonId/submissions" element={<ProtectedRoute><SubmissionList lessonOnly /></ProtectedRoute>} />
          <Route path="courses/:courseId/lessons/:lessonId/submissions/create" element={<ProtectedRoute allow={["student"]}><SubmissionForm mode="create" /></ProtectedRoute>} />
          <Route path="courses/:courseId/lessons/:lessonId/submissions/:submissionId/edit" element={<ProtectedRoute><SubmissionForm mode="edit" /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/team2/dashboard" replace />} />
        </Route>
      </Routes>
    </Team2AuthProvider>
  );
};

export default Index;
