import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const RoleEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    priority: 1,
  });

  useEffect(() => {
    const fetchRole = async () => {
      const token = getToken();
      if (!token) {
        setError("Та дахин нэвтэрнэ үү");
        setFetching(false);
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/roles/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setRole(data);
          setForm({
            name: data.name || "",
            description: data.description || "",
            priority: data.priority || 1,
          });
        } else {
          setError("Эрхийн мэдээллийг ачаалж чадсангүй");
        }
      } catch (err) {
        setError("Сервертэй холбогдоход алдаа гарлаа");
      } finally {
        setFetching(false);
      }
    };

    if (id) fetchRole();
  }, [id]);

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
      const response = await fetch(`${BASE_URL}/roles/${id}`, {
        method: "PUT",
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
        setError(data.message || "Эрх засахад алдаа гарлаа");
      }
    } catch (err) {
      setError("Сервертэй холбогдоход алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="bg-gray-50 min-h-screen p-10 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  const getRoleStyle = (roleName) => {
    if (roleName === "Системийн админ") return { accent: "#E24B4A", bg: "#FCEBEB" };
    if (roleName === "Сургуулийн админ") return { accent: "#BA7517", bg: "#FAEEDA" };
    if (roleName === "Сургуулийн багш") return { accent: "#1D9E75", bg: "#E1F5EE" };
    if (roleName === "Сургуулийн оюутан") return { accent: "#378ADD", bg: "#E6F1FB" };
    return { accent: "#6B7280", bg: "#F3F4F6" };
  };

  const style = getRoleStyle(form.name);

  return (
    <div className="bg-gray-50 min-h-screen p-10 font-sans flex flex-col items-center">
      <div className="w-full max-w-[500px]">
        <div className="mb-6">
          <p className="text-[11px] text-gray-400">Нүүр / Эрхүүд / Засах</p>
          <h1 className="text-[22px] font-bold text-gray-800 mt-1">Эрх засах</h1>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div
            className="bg-white rounded-[32px] p-10 shadow-sm border border-gray-100 relative overflow-hidden"
            style={{ borderTop: `6px solid ${style.accent}` }}
          >
            <div className="flex items-center gap-4 mb-8">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center"
                style={{ background: style.bg }}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={style.accent}
                  strokeWidth="2"
                >
                  <path
                    d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                    strokeLinecap="round"
                  />
                  <circle cx="9" cy="7" r="4" />
                </svg>
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-gray-900">{form.name}</h2>
                <p className="text-[13px] text-gray-400">{form.description || "Эрх"}</p>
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
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition focus:bg-white focus:border-gray-200"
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
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition focus:bg-white focus:border-gray-200"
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
                  className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl px-5 py-4 text-[14px] outline-none transition resize-none focus:bg-white focus:border-gray-200"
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
                  background: style.accent,
                  boxShadow: `0 10px 15px -3px ${style.accent}40`,
                }}
              >
                {loading ? "Хадгалж байна..." : "Хадгалах"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoleEdit;