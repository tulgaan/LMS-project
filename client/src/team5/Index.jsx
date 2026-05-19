
import { Routes, Route, useParams } from "react-router-dom";
import Team5Layout           from "./components/Team5Layout.jsx";
import Team5Index            from "./pages/Team5Index.jsx";
import CoursesPage           from "./pages/CoursesPage.jsx";
import QuestionTypesPage     from "./pages/QuestionTypesPage.jsx";
import QuestionLevelsPage    from "./pages/QuestionLevelsPage.jsx";
import QuestionListPage      from "./pages/QuestionListPage.jsx";
import QuestionForm          from "./pages/QuestionForm.jsx";
import {
  QuestionCreatePage,
  QuestionDetailPage,
  QuestionEditPage,
  QuestionReportPage,
  QuestionPointsPage,
} from "./pages/QuestionPages.jsx";

//  Wrapper components to extract URL params 
function QuestionListWrapper()   { const { course_id }                         = useParams(); return <QuestionListPage    courseId={course_id} />; }
function QuestionCreateWrapper() { const { course_id }                         = useParams(); return <QuestionCreatePage  courseId={course_id} />; }
function QuestionDetailWrapper() { const { course_id, question_id }            = useParams(); return <QuestionDetailPage  courseId={course_id} questionId={question_id} />; }
function QuestionEditWrapper()   { const { course_id, question_id }            = useParams(); return <QuestionEditPage    courseId={course_id} questionId={question_id} />; }
function QuestionReportWrapper() { const { course_id }                         = useParams(); return <QuestionReportPage  courseId={course_id} />; }
function QuestionPointsWrapper() { const { course_id }                         = useParams(); return <QuestionPointsPage  courseId={course_id} />; }

//  Main export 
export default function Team5() {
  return (
    <Team5Layout>
      <Routes>
        {/* Нүүр */}
        <Route index element={<Team5Index />} />

        {/* Тохиргоо */}
        <Route path="question-types"  element={<QuestionTypesPage />} />
        <Route path="question-levels" element={<QuestionLevelsPage />} />

        {/* Хичээлүүд */}
        <Route path="courses" element={<CoursesPage />} />

        {/* Асуултын жагсаалт хуудсуудыг ТОДОРХОЙ ЗАМААР эрэмбэлнэ */}
        {/* (report/create нь :question_id-тэй замаас өмнө байх ёстой) */}
        <Route path="courses/:course_id/questions/report"              element={<QuestionReportWrapper />} />
        <Route path="courses/:course_id/questions/create"              element={<QuestionCreateWrapper />} />
        <Route path="courses/:course_id/questions/:question_id/edit"   element={<QuestionEditWrapper />} />
        <Route path="courses/:course_id/questions/:question_id"        element={<QuestionDetailWrapper />} />
        <Route path="courses/:course_id/questions"                     element={<QuestionListWrapper />} />
        <Route path="courses/:course_id/question-points"               element={<QuestionPointsWrapper />} />

        {/* 404 fallback */}
        <Route path="*" element={
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-3">🔍</div>
            <div>Хуудас олдсонгүй</div>
            <a href="#" onClick={() => window.history.back()} className="text-blue-500 text-sm mt-2 inline-block hover:underline">← Буцах</a>
          </div>
        } />
      </Routes>
    </Team5Layout>
  );
}
