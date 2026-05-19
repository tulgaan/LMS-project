import { Link } from "react-router-dom";
import { canReview, sampleCourses, submissionApi } from "../api/team2Api";
import { useTeam2Auth } from "../components/Team2Auth";
import { useEffect, useState } from "react";

const Dashboard = () => {
  const { user, role } = useTeam2Auth();
  const reviewer = canReview(role);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const load = async () => {
      const all = await Promise.all(sampleCourses.map((course) => submissionApi.listCourseSubmissions(course.id, { role, user })));
      setSubmissions(all.flatMap((result) => result.data));
    };
    load();
  }, [role, user]);

  const checked = submissions.filter((item) => item.grade_point !== null && item.grade_point !== undefined).length;
  const pending = submissions.length - checked;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Нийт хичээл</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{sampleCourses.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{reviewer ? "Шалгах ажил" : "Миний илгээсэн"}</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{submissions.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">{reviewer ? "Хүлээгдэж буй" : "Дүгнэгдсэн"}</p>
          <p className="mt-2 text-3xl font-black text-slate-900">{reviewer ? pending : checked}</p>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Миний хичээлүүд</h2>
            <p className="mt-1 text-sm text-slate-500">
              {reviewer ? "Хичээлээ сонгоод оюутнуудын илгээсэн даалгаврыг шалгана." : "Хичээлээ сонгоод сэдэв рүү орж даалгавраа илгээнэ."}
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {sampleCourses.map((course) => (
            <Link key={course.id} to={`/team2/courses/${course.id}`} className="group rounded-3xl border border-slate-200 p-5 transition hover:border-blue-300 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-blue-600">{course.code}</p>
                  <h3 className="mt-2 text-lg font-black text-slate-900">{course.name}</h3>
                </div>
                <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{course.semester}</span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600">{course.description}</p>
              <div className="mt-5 font-bold text-blue-600 group-hover:text-blue-700">Хичээл рүү орох →</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
