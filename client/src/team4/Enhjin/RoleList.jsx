import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const RoleList = () => {
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRoles = async () => {
      const token = getToken();
      if (!token) {
        setError("Та дахин нэвтэрнэ үү");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/roles`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setRoles(data.items || data.data || []);
        } else {
          setError("Эрхүүдийн жагсаалтыг ачаалж чадсангүй");
        }
      } catch (err) {
        setError("Сервертэй холбогдоход алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    };

    fetchRoles();
  }, []);

  const getRoleStyle = (roleName) => {
    if (roleName === "Системийн админ") return { accent: "#E24B4A", bg: "#FCEBEB", text: "#791F1F" };
    if (roleName === "Сургуулийн админ") return { accent: "#BA7517", bg: "#FAEEDA", text: "#633806" };
    if (roleName === "Сургуулийн багш") return { accent: "#1D9E75", bg: "#E1F5EE", text: "#085041" };
    if (roleName === "Сургуулийн оюутан") return { accent: "#378ADD", bg: "#E6F1FB", text: "#0C447C" };
    return { accent: "#6B7280", bg: "#F3F4F6", text: "#374151" };
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-xs text-gray-400 mb-1">Нүүр / Эрхүүд</p>
            <h1 className="text-lg font-medium text-gray-900">Хэрэглэгчийн эрх</h1>
          </div>
          <button
            onClick={() => navigate("/team4/roles/create")}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50"
          >
            + Шинэ эрх
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-4 gap-4">
          {roles.map((role) => {
            const style = getRoleStyle(role.name);
            return (
              <div
                key={role.id}
                className="bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col"
                style={{ borderTop: `3px solid ${style.accent}` }}
              >
                <div className="p-5 flex-1">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center mb-4"
                    style={{ background: style.bg }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                        stroke={style.text}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <circle cx="9" cy="7" r="4" stroke={style.text} strokeWidth="1.5" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-gray-800 mb-1">{role.name}</h3>
                  <p className="text-xs text-gray-400 mb-4">{role.description || "-"}</p>
                </div>

                <div className="px-5 pb-4">
                  <button
                    onClick={() => navigate(`/team4/roles/${role.id}/edit`)}
                    className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
                  >
                    Засах
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RoleList;