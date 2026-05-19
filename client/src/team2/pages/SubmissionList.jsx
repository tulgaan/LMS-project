import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { canReview, getCourseById, getLessonById, submissionApi } from "../api/team2Api";
import StatusBadge from "../components/StatusBadge";
import { useTeam2Auth } from "../components/Team2Auth";

const SubmissionList = ({ lessonOnly = false }) => {
  const { courseId = 101, lessonId = 3 } = useParams();
  const { role, user } = useTeam2Auth();
  const reviewer = canReview(role);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const course = getCourseById(courseId);
  const lesson = getLessonById(lessonId);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const result = lessonOnly
        ? await submissionApi.listLessonSubmissions(courseId, lessonId, { role, user })
        : await submissionApi.listCourseSubmissions(courseId, { role, user });
      setItems(result.data);
      setLoading(false);
    };
    load();
  }, [courseId, lessonId, lessonOnly, role, user]);

  const title = useMemo(() => {
    if (reviewer) return lessonOnly ? "Сэдэвт илгээсэн даалгавар" : "Илгээсэн даалгаврын жагсаалт";
    return lessonOnly ? "Миний илгээсэн даалгавар" : "Миний даалгаврууд";
  }, [reviewer, lessonOnly]);

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-bold text-blue-600">{course.code}</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{lessonOnly && lesson ? lesson.name : course.name}</p>
        </div>
        {!reviewer && lessonOnly && (
          <Link to={`/team2/courses/${courseId}/lessons/${lessonId}/submissions/create`} className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white">
            + Даалгавар илгээх
          </Link>
        )}
      </div>

      {loading ? (
        <div className="mt-6 rounded-2xl bg-slate-50 p-6 text-slate-500">Мэдээлэл ачаалж байна...</div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
          <h3 className="text-lg font-black text-slate-900">Илгээсэн даалгавар олдсонгүй</h3>
          {!reviewer && lessonOnly && <p className="mt-2 text-sm text-slate-500">Та энэ сэдэв дээр даалгавраа илгээгээгүй байна.</p>}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                {reviewer && <th className="p-4">Оюутан</th>}
                <th className="p-4">Гарчиг</th>
                <th className="p-4">Төлөв</th>
                <th className="p-4">Оноо</th>
                <th className="p-4">Илгээсэн</th>
                <th className="p-4">Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const canStudentEdit = !reviewer && (item.grade_point === null || item.grade_point === undefined);
                return (
                  <tr key={item.id} className="border-b hover:bg-slate-50">
                    {reviewer && <td className="p-4 font-semibold text-slate-900">{item.student_name || item.user?.first_name || item.user_id}</td>}
                    <td className="p-4 font-semibold text-slate-800">{item.title || item.content?.slice?.(0, 40) || "Даалгавар"}</td>
                    <td className="p-4"><StatusBadge status={item.status} /></td>
                    <td className="p-4 font-bold">{item.grade_point ?? "—"}</td>
                    <td className="p-4 text-slate-500">{item.submitted_at || item.created_at || "—"}</td>
                    <td className="p-4">
                      <Link to={`/team2/courses/${courseId}/lessons/${item.lesson_id || lessonId}/submissions/${item.id}/edit`} className="font-bold text-blue-600">
                        {reviewer ? "Шалгах" : canStudentEdit ? "Засах" : "Харах"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default SubmissionList;
