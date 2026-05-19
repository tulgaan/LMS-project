import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const RoleCreate = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    priority: 1,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!form.name.trim()) {
      setError("Эрхийн нэр оруулна уу");
      setLoading(false);
      return;
    }

    const token = getToken();
    if (!token) {
      setError("Та дахин нэвтэрнэ үү");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        navigate("/team4/roles");
      } else {
        const data = await response.json();
        setError(data.message || "Эрх үүсгэхэд алдаа гарлаа");
      }
    } catch (err) {
      setError("Сервертэй холбогдоход алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  const theme = {
    accent: "#3B82F6",
    bg: "#F0F5FF",
  };

  return (
    <div className="bg-gray-50 min-h-screen p-10 font-sans flex flex-col items-center">
      <div className="w-full max-w-[500px]">
        <div className="mb-6">
          <p className="text-[11px] text-gray-400">Нүүр / Эрхүүд / Шинэ</p>
          <h1 className="text-[22px] font-bold text-gray-800 mt-1">Шинэ эрх үүсгэх</h1>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div
            className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100 relative overflow-hidden"
            style={{ borderTop: `6px solid ${theme.accent}` }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: theme.bg }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="2"
                >
                  <path
                    d="M12 5v14M5 12h14"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-gray-900">Шинэ эрх нэмэх</h2>
                <p className="text-[13px] text-gray-400">Системд шинэ үүрэг тодорхойлох</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="text-left">
                <label className="block text-[12px] text-gray-400 mb-2 ml-1 font-medium">
                  Эрхийн нэр
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Жишээ: Зочин багш"
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition focus:bg-white focus:border-blue-200"
                  required
                />
              </div>

              <div className="text-left">
                <label className="block text-[12px] text-gray-400 mb-2 ml-1 font-medium">
                  Эрэмбэ
                </label>
                <input
                  type="number"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition focus:bg-white focus:border-blue-200"
                />
              </div>

              <div className="text-left">
                <label className="block text-[12px] text-gray-400 mb-2 ml-1 font-medium">
                  Тайлбар
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Энэхүү эрхийн талаарх тайлбар..."
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition resize-none focus:bg-white focus:border-blue-200"
                />
              </div>
            </div>

            <div className="flex justify-end items-center gap-6 mt-10">
              <button
                type="button"
                onClick={() => navigate("/team4/roles")}
                className="text-[14px] font-bold text-gray-400 hover:text-gray-600 transition"
              >
                Болих
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-10 py-4 rounded-2xl text-[14px] font-bold text-white shadow-lg transition active:scale-95"
                style={{
                  background: theme.accent,
                  boxShadow: `0 10px 15px -3px ${theme.accent}40`,
                }}
              >
                {loading ? "Үүсгэж байна..." : "Үүсгэх"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoleCreate;