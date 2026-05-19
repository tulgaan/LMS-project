import { Link } from "react-router-dom";

const courses = [
  { id: 294, code: "F.ITM294", name: "Өгөгдлийн ухаан", students: "25/30" },
  { id: 305, code: "F.ITM305", name: "Их өгөгдлийн аналитик", students: "20/25" },
  { id: 301, code: "F.ITM301", name: "Веб систем ба технологи", students: "30/30" },
];

const TeacherCoursePage = () => {
  return (
    <div>
      <h2 className="text-[34px] font-bold mb-8 text-slate-900">
        Зааж буй хичээлүүд
      </h2>

      <div className="space-y-6 max-w-[900px]">
        {courses.map((course) => (
          <Link
            key={course.id}
            to={`/team1/courses/${course.id}`}
            className="block bg-white rounded-[20px] border border-slate-200 shadow-sm p-5 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-blue-700 font-semibold text-sm">
                  {course.code}
                </div>
                <div className="text-slate-900 font-semibold">
                  {course.name}
                </div>
              </div>

              <div className="text-sm text-slate-700">
                Оюутан: <span className="font-semibold">{course.students}</span>
              </div>
            </div>

            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="w-3/4 h-full bg-teal-400 rounded-full"></div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TeacherCoursePage;