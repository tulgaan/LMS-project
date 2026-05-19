import { Link, useParams } from "react-router-dom";

const TeacherCourseSectionsPage = () => {
  const { course_id } = useParams();

  const sections = [
    { key: "lecture", label: "Лекц" },
    { key: "lab", label: "Лаборатор" },
    { key: "seminar", label: "Семинар" },
  ];

  return (
    <div className="max-w-[950px]">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/team1/courses" className="text-3xl text-blue-600">
          ←
        </Link>
        <h2 className="text-[20px] font-semibold text-slate-900">
          F.ITM{course_id} Хичээлийн материал
        </h2>
      </div>

      <div className="space-y-6">
        {sections.map((section) => (
          <div
            key={section.key}
            className="bg-white rounded-[22px] border border-slate-200 shadow-sm p-6 flex items-center justify-between"
          >
            <div className="text-[22px] font-bold text-slate-900">
              {section.label}
            </div>

            <div className="flex gap-3">
              <Link
                to={`/team1/courses/${course_id}/${section.key}`}
                className="px-8 py-2 rounded-full bg-blue-300 text-slate-900 shadow-sm"
              >
                Харах
              </Link>

              <Link
                to={`/team1/courses/${course_id}/${section.key}/create`}
                className="px-8 py-2 rounded-full bg-blue-400 text-slate-900 shadow-sm"
              >
                +
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TeacherCourseSectionsPage;