import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";

const LessonDetailPage = () => {
  const { course_id, lesson_id } = useParams();
  const [lesson, setLesson] = useState(null);

  useEffect(() => {
    fetch(`https://todu.mn/bs/lms/v1/lessons/${lesson_id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    })
      .then((r) => r.json())
      .then((data) => setLesson(data));
  }, [lesson_id]);

  if (!lesson) return <div className="p-6">Уншиж байна...</div>;

  return (
    <div className="flex-1 p-6 max-w-3xl">
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
            {lesson.type?.name}
          </span>
          <h1 className="text-2xl font-bold mt-2">{lesson.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/team1/courses/${course_id}/lessons/${lesson_id}/edit`}
            className="bg-gray-100 px-4 py-2 rounded text-sm hover:bg-gray-200"
          >
            Засах
          </Link>
          <Link
            to={`/team1/courses/${course_id}/lessons`}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
          >
            Буцах
          </Link>
        </div>
      </div>

      {lesson.content && (
        <div
          className="prose max-w-none mt-4"
          dangerouslySetInnerHTML={{ __html: lesson.content }}
        />
      )}
    </div>
  );
};

export default LessonDetailPage;