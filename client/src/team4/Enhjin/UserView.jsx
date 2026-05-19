import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getImageUrl, parseField } from "../utils/api";


function resolveRole(u) {
  const global = parseField(u, "role");
  if (global && (global.id || global.name)) {
    const isSystem = global.id === 10 && (!u?.schools || u.schools.length === 0);
    return {
      id: global.id ?? null,
      name: isSystem ? "Системийн админ" : global.name || null,
    };
  }
  const schools = u?.schools || [];
  for (const s of schools) {
    const r = parseField(s, "role");
    if (r && (r.id || r.name)) {
      const isSystem = s.id === 0 && r.id === 10;
      let name = r.name || null;
      if (isSystem) name = "Системийн админ";
      else if (r.id === 10) name = "Сургуулийн админ";
      else if (r.id === 20) name = "Сургуулийн багш";
      else if (r.id === 30) name = "Сургуулийн оюутан";
      return { id: r.id ?? null, name };
    }
  }
  return { id: null, name: null };
}

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const roleColors = {
  "Системийн админ": { bg: "#fef2f2", color: "#991b1b" },
  "Сургуулийн админ": { bg: "#fffbeb", color: "#92400e" },
  "Сургуулийн багш": { bg: "#ecfdf5", color: "#065f46" },
  "Сургуулийн оюутан": { bg: "#eff6ff", color: "#1e40af" },
};

const UserView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      const token = getToken();
      if (!token) {
        setError("Та дахин нэвтэрнэ үү");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data);
        } else if (response.status === 404) {
          setError("Хэрэглэгч олдсонгүй");
        } else {
          setError("Хэрэглэгчийн мэдээллийг ачаалж чадсангүй");
        }
      } catch (err) {
        setError("Сервертэй холбогдоход алдаа гарлаа");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchUser();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen p-6">
        <div className="max-w-xl mx-auto text-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="bg-gray-50 min-h-screen p-6">
        <div className="max-w-xl mx-auto text-center py-20">
          <p className="text-red-500 mb-4">{error || "Хэрэглэгч олдсонгүй"}</p>
          <button
            onClick={() => navigate("/team4/users")}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            Буцах
          </button>
        </div>
      </div>
    );
  }

  const resolved = resolveRole(user);
  const roleName = resolved.name || "Хэрэглэгч";
  const rc = roleColors[roleName] || { bg: "#f3f4f6", color: "#374151" };
  const initials = `${user.last_name?.[0] || ""}${user.first_name?.[0] || ""}`;

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-xl mx-auto">
        <div className="flex items-center gap-2 mb-5">
          <button
            onClick={() => navigate("/team4/users")}
            className="text-xs text-gray-400 hover:text-blue-500 transition-colors"
          >
            ← Хэрэглэгчид рүү буцах
          </button>
          <span className="text-gray-300">/</span>
          <span className="text-xs text-gray-400 font-medium">
            {user.last_name} {user.first_name} (ID: {id})
          </span>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          {/* Header Section - UI хэвээр, зураг дэмжих */}
          <div className="bg-gray-50 border-b border-gray-100 p-5 flex items-center gap-4">
            {user.picture ? (
              <img
                src={getImageUrl(user.picture)}
                alt="avatar"
                className="w-14 h-14 rounded-full object-cover flex-shrink-0 border-2 border-blue-50 shadow-sm"
                onError={(e) => { e.target.style.display = "none"; }}
              />
            ) : (
              <div
                className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-blue-600 font-bold text-lg flex-shrink-0 border-2 border-blue-50 shadow-sm"
                style={{ background: rc.bg, color: rc.color }}
              >
                {initials}
              </div>
            )}
            <div className="flex-1">
              <p className="text-base font-semibold text-gray-900 mb-0.5">
                {user.last_name} {user.first_name}
              </p>
              <p className="text-xs text-gray-400 mb-2">{user.email}</p>
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide"
                style={{ background: rc.bg, color: rc.color }}
              >
                {roleName}
              </span>
            </div>
            <button
              onClick={() => navigate(`/team4/users/${id}/edit`)}
              className="text-xs px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300 font-medium transition-all shadow-sm"
            >
              Мэдээлэл засах
            </button>
          </div>

          {/* Details Section */}
          <div className="p-6">
            <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-[0.1em] mb-5">
              Системийн мэдээлэл
            </h3>
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <div className="border-l-2 border-gray-100 pl-3">
                <p className="text-[10px] font-medium text-gray-400 mb-1 uppercase">Ургийн овог</p>
                <p className="text-sm font-medium text-gray-800">{user.family_name || "-"}</p>
              </div>
              <div className="border-l-2 border-gray-100 pl-3">
                <p className="text-[10px] font-medium text-gray-400 mb-1 uppercase">Утасны дугаар</p>
                <p className="text-sm font-medium text-gray-800">{user.phone || "-"}</p>
              </div>
              <div className="border-l-2 border-gray-100 pl-3">
                <p className="text-[10px] font-medium text-gray-400 mb-1 uppercase">Нэвтрэх нэр</p>
                <p className="text-sm font-medium text-gray-800">{user.username || "-"}</p>
              </div>
              <div className="border-l-2 border-gray-100 pl-3">
                <p className="text-[10px] font-medium text-gray-400 mb-1 uppercase">Хэрэглэгчийн ID</p>
                <p className="text-sm font-medium text-gray-800 font-mono">{user.id}</p>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="bg-gray-50/50 px-6 py-4 border-t border-gray-100 flex justify-between items-center">
            <p className="text-[10px] text-gray-400">
              Бүртгүүлсэн: {user.created_at ? new Date(user.created_at).toLocaleDateString("mn-MN") : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserView;