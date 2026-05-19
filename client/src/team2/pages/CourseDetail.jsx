import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  canReview,
  canSubmit,
  getCourseById,
  getLessonsByCourse,
  lessonApi,
} from "../api/team2Api";
import { useTeam2Auth } from "../components/Team2Auth";

const CourseDetail = () => {
  const { courseId = 101 } = useParams();
  const { role, user } = useTeam2Auth();
  const course = getCourseById(courseId);
  const reviewer = canReview(role);

  const [lessons, setLessons] = useState(getLessonsByCourse(courseId));
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    title: "",
    type: "Лекц",
    content: "",
    point: 0,
    is_attendable: false,
  });

  const loadLessons = async () => {
    setLoading(true);
    const result = await lessonApi.listCourseLessons(courseId);
    const apiLessons = result.data || [];
    const staticLessons = getLessonsByCourse(courseId);

    const merged = [...apiLessons, ...staticLessons].filter(
      (lesson, index, array) =>
        index ===
        array.findIndex(
          (item) =>
            String(item.id || item._id || item.title || item.name) ===
            String(lesson.id || lesson._id || lesson.title || lesson.name)
        )
    );

    setLessons(merged);
    setLoading(false);
  };

  useEffect(() => {
    loadLessons();
  }, [courseId]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleCreateLesson = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!form.title.trim()) {
      setMessage("Сэдвийн нэр оруулна уу.");
      return;
    }

    try {
      setSaving(true);

      const result = await lessonApi.createCourseLesson(courseId, {
        teacher_id: user?.id || 3,
        teacher_name:
          [user?.last_name, user?.first_name].filter(Boolean).join(" ") ||
          "Болд Багш",
        title: form.title,
        type: form.type,
        content: form.content,
        point: Number(form.point || 0),
        is_attendable: form.is_attendable,
      });

      setLessons((prev) => [result.data, ...prev]);
      setForm({
        title: "",
        type: "Лекц",
        content: "",
        point: 0,
        is_attendable: false,
      });
      setMessage("Сэдэв амжилттай нэмэгдлээ. Compass дээр team2lessons collection-д харагдана.");
    } catch (error) {
      setMessage(error.message || "Сэдэв нэмэхэд алдаа гарлаа.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <p className="text-sm font-bold text-blue-600">{course.code}</p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">{course.name}</h2>
            <p className="mt-2 text-slate-600">{course.description}</p>
            <p className="mt-3 text-sm text-slate-500">
              Багш: {course.teacher} · {course.semester}
            </p>
          </div>

          {reviewer && (
            <Link
              to={`/team2/courses/${course.id}/submissions`}
              className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white"
            >
              Илгээсэн даалгаврууд харах
            </Link>
          )}
        </div>
      </section>

      {reviewer && (
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-black text-slate-900">Сонгосон хичээл дээр сэдэв нэмэх</h3>
          <p className="mt-1 text-sm text-slate-500">
          
          </p>

          <form onSubmit={handleCreateLesson} className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-bold text-slate-700">Сэдвийн нэр</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Жишээ: Express.js үндэс"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-700">Төрөл</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              >
                <option>Лекц</option>
                <option>Лаборатори</option>
                <option>Семинар</option>
                <option>Даалгавар</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-bold text-slate-700">Оноо</label>
              <input
                name="point"
                type="number"
                value={form.point}
                onChange={handleChange}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <label className="mt-8 flex items-center gap-3 text-sm font-bold text-slate-700">
              <input
                name="is_attendable"
                type="checkbox"
                checked={form.is_attendable}
                onChange={handleChange}
                className="h-4 w-4"
              />
              Ирц бүртгэх эсэх
            </label>

            <div className="md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Агуулга</label>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                rows="4"
                placeholder="Сэдвийн товч агуулга..."
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-3 md:flex-row md:items-center">
              <button
                type="submit"
                disabled={saving}
                className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white disabled:opacity-60"
              >
                {saving ? "Хадгалж байна..." : "Сэдэв нэмэх"}
              </button>

              {message && (
                <p className="text-sm font-semibold text-slate-600">{message}</p>
              )}
            </div>
          </form>
        </section>
      )}

      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-xl font-black text-slate-900">Хичээлийн сэдвүүд</h3>
          {loading && <span className="text-sm text-slate-500">Ачааллаж байна...</span>}
        </div>

        <div className="mt-5 space-y-3">
          {lessons.map((lesson) => (
            <div
              key={lesson.id || lesson._id || lesson.title || lesson.name}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-4 md:flex-row md:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xl bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {lesson.type}
                  </span>
                  {lesson.due_date && (
                    <span className="text-xs font-semibold text-slate-500">
                      Дуусах: {lesson.due_date}
                    </span>
                  )}
                  {lesson.createdAt && (
                    <span className="text-xs font-semibold text-slate-500">
                      MongoDB record
                    </span>
                  )}
                </div>

                <h4 className="mt-2 font-black text-slate-900">
                  {lesson.name || lesson.title}
                </h4>

                {lesson.content && (
                  <p className="mt-1 text-sm text-slate-500">{lesson.content}</p>
                )}

                <p className="mt-1 text-sm text-slate-500">Оноо: {lesson.point}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/team2/courses/${course.id}/lessons/${lesson.id || lesson._id}/submissions`}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700"
                >
                  {reviewer ? "Илгээсэн ажлууд" : "Миний илгээлт"}
                </Link>

                {canSubmit(role) && lesson.type === "Даалгавар" && (
                  <Link
                    to={`/team2/courses/${course.id}/lessons/${lesson.id || lesson._id}/submissions/create`}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white"
                  >
                    Даалгавар илгээх
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CourseDetail;
