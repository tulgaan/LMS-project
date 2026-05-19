import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTeam2Auth } from "../components/Team2Auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const { user, login, authError } = useTeam2Auth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) navigate("/team2/dashboard", { replace: true });
  }, [user, navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await login({ email, password, push_token: "" });
      navigate("/team2/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message || "Нэвтрэх нэр эсвэл нууц үг буруу байна.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-140px)] items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl shadow-slate-200/70">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-black text-white">
            LMS
          </div>
          <h1 className="mt-5 text-2xl font-black text-slate-900">Системд нэвтрэх</h1>
          <p className="mt-2 text-sm text-slate-500">F.ITM301 · Даалгаврын хэсэг</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Имэйл хаяг</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@must.edu.mn"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Нууц үг</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </label>

          {(message || authError) && (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {message || authError}
            </div>
          )}

          <button
            disabled={loading}
            className="w-full rounded-2xl bg-blue-600 px-5 py-3 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Нэвтэрч байна..." : "Нэвтрэх"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
