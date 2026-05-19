import { Link, useParams } from "react-router-dom";

const lessons = [
  { id: 1, name: "HTML үндэс", type: "Лекц" },
  { id: 2, name: "HTML үндэс", type: "Лекц" },
  { id: 3, name: "ReactJS Hello World", type: "Лаборатори" },
  { id: 4, name: "MERN stack-ийн тухай", type: "Лекц" },
  { id: 5, name: "Session болон validation ашиглах", type: "Лаборатори" },
  { id: 6, name: "JWT ашиглах", type: "Лаборатори" },
];

const LessonListPage = () => {
  const { course_id, section_type } = useParams();

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <Link
          to={`/team1/courses/${course_id}`}
          className="text-3xl text-blue-600"
        >
          ←
        </Link>

        <Link
          to={`/team1/courses/${course_id}/${section_type}/create`}
          className="bg-[#2563eb] hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl shadow"
        >
          + Сэдэв нэмэх
        </Link>
      </div>

      <div className="bg-white rounded-[22px] shadow-sm border border-slate-200 overflow-hidden">
        <div className="grid grid-cols-12 px-6 py-4 bg-slate-50 text-sm font-semibold text-slate-500">
          <div className="col-span-1">№</div>
          <div className="col-span-6">НЭР</div>
          <div className="col-span-2">ТӨРӨЛ</div>
          <div className="col-span-3 text-right">ҮЙЛДЭЛ</div>
        </div>

        {lessons.map((lesson, index) => (
          <div
            key={lesson.id}
            className="grid grid-cols-12 px-6 py-5 border-t border-slate-100 items-center hover:bg-slate-50 transition"
          >
            <div className="col-span-1 text-slate-400">{index + 1}</div>

            <div className="col-span-6 text-[15px] font-medium text-slate-800">
              {lesson.name}
            </div>

            <div className="col-span-2">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  lesson.type === "Лекц"
                    ? "bg-blue-100 text-blue-600"
                    : "bg-orange-100 text-orange-600"
                }`}
              >
                {lesson.type}
              </span>
            </div>

            <div className="col-span-3 flex justify-end gap-5 text-sm">
              <Link
                to={`/team1/courses/${course_id}/${section_type}/${lesson.id}`}
                className="text-blue-600 font-medium hover:underline"
              >
                Харах
              </Link>
              <Link
                to={`/team1/courses/${course_id}/${section_type}/${lesson.id}/edit`}
                className="text-slate-500 font-medium hover:underline"
              >
                Засах
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LessonListPage;