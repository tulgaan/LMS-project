import { useEffect, useState } from "react";
import { team2Assignment3Api } from "../api/team2Api";
import { useTeam2Auth } from "../components/Team2Auth";

const JsonBox = ({ value }) => (
  <pre className="mt-3 max-h-80 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-emerald-100">
    {JSON.stringify(value, null, 2)}
  </pre>
);

const Assignment3Endpoints = () => {
  const { role, user } = useTeam2Auth();
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState(null);
  const [commentResult, setCommentResult] = useState(null);
  const [comment, setComment] = useState("Сайн хийсэн байна. Дараагийн удаа тайлбараа илүү дэлгэрүүлээрэй.");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?.id || 4;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError("");
        const [summaryData, historyData] = await Promise.all([
          team2Assignment3Api.getTeacherDashboardSummary(role === "student" ? "teacher" : role),
          team2Assignment3Api.getStudentSubmissionHistory(userId),
        ]);
        setSummary(summaryData);
        setHistory(historyData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [role, userId]);

  const submitComment = async (event) => {
    event.preventDefault();
    try {
      setError("");
      const result = await team2Assignment3Api.createSubmissionComment({
        submission_id: "s-502",
        teacher_id: user?.id || 3,
        role: role === "student" ? "teacher" : role,
        comment,
      });
      setCommentResult(result);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-sm font-bold text-blue-600">Бие даалт 3 · Team 2</p>
        <h2 className="mt-1 text-2xl font-black text-slate-900">Шинэ backend endpoint demo</h2>
        <p className="mt-2 text-sm text-slate-500">
          Энэ хэсэг нь NodeJS + Express backend дээр нэмсэн 3 шинэ endpoint-ийг frontend-ээс дуудаж харуулж байна.
        </p>
        {error && <div className="mt-4 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700">{error}</div>}
      </section>

      {loading ? (
        <div className="rounded-3xl bg-white p-6 text-slate-500 shadow-sm">Backend endpoint-уудыг дуудаж байна...</div>
      ) : (
        <>
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900">1. GET /api/team2/teacher/dashboard-summary</h3>
                <p className="mt-1 text-sm text-slate-500">Багшийн dashboard дээр харагдах summary статистик.</p>
              </div>
              <span className="rounded-2xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">GET</span>
            </div>
            <JsonBox value={summary} />
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900">2. GET /api/team2/users/{userId}/submission-history</h3>
                <p className="mt-1 text-sm text-slate-500">Оюутны илгээсэн даалгаврын түүх.</p>
              </div>
              <span className="rounded-2xl bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">GET</span>
            </div>
            <JsonBox value={history} />
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              <div>
                <h3 className="text-xl font-black text-slate-900">3. POST /api/team2/submission-comments</h3>
                <p className="mt-1 text-sm text-slate-500">Багш/админ submission дээр comment үлдээх endpoint.</p>
              </div>
              <span className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700">POST</span>
            </div>

            <form onSubmit={submitComment} className="mt-5 space-y-3">
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className="min-h-28 w-full rounded-2xl border border-slate-200 p-4 text-sm outline-none focus:border-blue-400"
              />
              <button className="rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700">
                Comment хадгалах
              </button>
            </form>

            {commentResult && <JsonBox value={commentResult} />}
          </section>
        </>
      )}
    </div>
  );
};

export default Assignment3Endpoints;
