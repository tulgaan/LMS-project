import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { canReview, getCourseById, getLessonById, submissionApi } from "../api/team2Api";
import { useTeam2Auth } from "../components/Team2Auth";

const SubmissionForm = ({ mode = "create" }) => {
  const navigate = useNavigate();
  const { courseId = 101, lessonId = 3, submissionId } = useParams();
  const { user, role } = useTeam2Auth();
  const reviewer = canReview(role);
  const course = getCourseById(courseId);
  const lesson = getLessonById(lessonId);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({ title: "", content: "", file_url: "", grade_point: "", teacher_comment: "" });
  const [isGraded, setIsGraded] = useState(false);

  useEffect(() => {
    if (mode === "edit" && submissionId) {
      const item = submissionApi.getLocalById(submissionId);
      if (item) {
        setIsGraded(item.grade_point !== null && item.grade_point !== undefined);
        setForm({
          title: item.title || "",
          content: item.content || "",
          file_url: item.file_url || "",
          grade_point: item.grade_point ?? "",
          teacher_comment: item.teacher_comment || "",
        });
      }
    }
  }, [mode, submissionId]);

  const readOnlyStudent = !reviewer && mode === "edit" && isGraded;

  const submit = async (event) => {
    event.preventDefault();
    if (readOnlyStudent) return;
    setMessage("");

    const payload = reviewer && mode === "edit"
      ? { grade_point: Number(form.grade_point || 0), teacher_comment: form.teacher_comment }
      : {
          title: form.title,
          content: form.content,
          file_url: form.file_url,
          user_id: user?.id,
          user_email: user?.email || user?.username,
          student_name: [user?.last_name, user?.first_name].filter(Boolean).join(" ") || user?.email || "Одоогийн хэрэглэгч",
        };

    if (mode === "create") await submissionApi.createSubmission(courseId, lessonId, payload);
    else await submissionApi.updateSubmission(courseId, lessonId, submissionId, payload);

    setMessage("Амжилттай хадгаллаа.");
    setTimeout(() => navigate(`/team2/courses/${courseId}/lessons/${lessonId}/submissions`), 700);
  };

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-bold text-blue-600">{course.code} · {lesson?.name || `Сэдэв #${lessonId}`}</p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">
            {mode === "create" ? "Даалгавар илгээх" : reviewer ? "Даалгавар шалгах" : readOnlyStudent ? "Илгээсэн даалгавар" : "Илгээсэн даалгавраа засах"}
          </h2>
        </div>
        <Link to={`/team2/courses/${courseId}/lessons/${lessonId}/submissions`} className="rounded-2xl bg-slate-100 px-5 py-3 font-bold text-slate-700">Буцах</Link>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-5 lg:grid-cols-[1fr_.8fr]">
        <div className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Гарчиг</span>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} disabled={reviewer || readOnlyStudent} required className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Хариултын агуулга</span>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} disabled={reviewer || readOnlyStudent} required rows={8} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Файл эсвэл холбоос</span>
            <input value={form.file_url} onChange={(e) => setForm({ ...form, file_url: e.target.value })} disabled={reviewer || readOnlyStudent} placeholder="Google Drive, GitLab, YouTube холбоос" className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 disabled:bg-slate-100" />
          </label>
        </div>

        <div className="space-y-4 rounded-3xl bg-slate-50 p-5">
          <h3 className="text-lg font-black text-slate-900">{reviewer ? "Багшийн үнэлгээ" : "Үнэлгээний мэдээлэл"}</h3>
          {reviewer && mode === "edit" ? (
            <>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Оноо</span>
                <input type="number" min="0" max="100" value={form.grade_point} onChange={(e) => setForm({ ...form, grade_point: e.target.value })} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Багшийн тайлбар</span>
                <textarea value={form.teacher_comment} onChange={(e) => setForm({ ...form, teacher_comment: e.target.value })} rows={5} className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500" />
              </label>
            </>
          ) : (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-blue-800">
              {isGraded ? `Оноо: ${form.grade_point || 0}. ${form.teacher_comment || "Багшийн тайлбар ороогүй байна."}` : "Багш шалгасны дараа оноо болон тайлбар энд харагдана."}
            </div>
          )}
          {!readOnlyStudent && (
            <button className="w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700">
              {mode === "create" ? "Илгээх" : reviewer ? "Үнэлгээ хадгалах" : "Өөрчлөлт хадгалах"}
            </button>
          )}
          {message && <div className="rounded-2xl bg-white p-4 text-sm text-slate-700">{message}</div>}
        </div>
      </form>
    </section>
  );
};

export default SubmissionForm;
