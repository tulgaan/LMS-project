import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEdit2, FiSearch, FiPlus, FiTrash2 } from "react-icons/fi";
import DeleteModal from "./DeleteModal";
import { useAuth } from "../utils/AuthContext";
import { apiGet, apiDelete, getImageUrl } from "../utils/api";


function getSchoolId(school) {
  return (
    school?.id ?? school?.school_id ?? school?.SCHOOL_ID ?? school?.ID ?? null
  );
}


function getRoleName(user, currentSchoolId) {
  const matchedSchool = (user?.schools || []).find(
    (s) => String(s.id) === String(currentSchoolId)
  );
  return (
    matchedSchool?.roles?.[0]?.name ||
    matchedSchool?.role?.name ||
    "-"
  );
}

// Canonical rank key — lower = topper in the table.
function normalizeRole(roleName) {
  const n = (roleName || "").toLowerCase();
  if (n === "админ" || n === "admin") return "admin";
  if (n === "сургагч" || n === "teacher" || n === "багш" || n === "сургуулийн багш") return "teacher";
  if (n === "суралцагч" || n === "student" || n === "оюутан" || n === "сургуулийн оюутан") return "student";
  return n;
}

function roleBadgeStyle(roleName) {
  const r = normalizeRole(roleName);
  if (r === "admin") return { bg: "#FCEBEB", color: "#791F1F" };
  if (r === "teacher") return { bg: "#E1F5EE", color: "#085041" };
  if (r === "student") return { bg: "#E6F1FB", color: "#0C447C" };
  return { bg: "#F3F4F6", color: "#374151" };
}

const ROLE_ORDER = { admin: 0, teacher: 1, student: 2 };
const PAGE_SIZE = 20;

const UserList = () => {
  const navigate = useNavigate();
  const { school } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteUser, setDeleteUser] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const schoolId = getSchoolId(school);

  useEffect(() => {
    if (schoolId == null) {
      setLoading(false);
      setError("Сургууль сонгогдоогүй байна.");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError("");
        const res = await apiGet(`/schools/${schoolId}/users?limit=10000`);
        if (cancelled) return;
        const items = res?.items ?? res?.data ?? [];
        const enriched = items.map((u) => ({
          ...u,
          roleName: getRoleName(u, schoolId),
        }));
        setUsers(enriched);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Хэрэглэгчдийн мэдээлэл авахад алдаа гарлаа.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [schoolId]);

  const filteredUsers = useMemo(() => {
    let result = [...users];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((u) => {
        const firstLast = `${u.first_name || ""} ${u.last_name || ""}`.toLowerCase();
        const lastFirst = `${u.last_name || ""} ${u.first_name || ""}`.toLowerCase();
        return (
          firstLast.includes(q) ||
          lastFirst.includes(q) ||
          String(u.email || "").toLowerCase().includes(q) ||
          String(u.username || "").toLowerCase().includes(q) ||
          String(u.phone || "").toLowerCase().includes(q)
        );
      });
    }

    if (roleFilter !== "all") {
      result = result.filter((u) => normalizeRole(u.roleName) === roleFilter);
    }

    // Higher-access roles appear topper.
    result.sort((a, b) => {
      const ra = ROLE_ORDER[normalizeRole(a.roleName)] ?? 99;
      const rb = ROLE_ORDER[normalizeRole(b.roleName)] ?? 99;
      if (ra !== rb) return ra - rb;
      const na = `${a.last_name || ""} ${a.first_name || ""}`.trim();
      const nb = `${b.last_name || ""} ${b.first_name || ""}`.trim();
      return na.localeCompare(nb);
    });

    return result;
  }, [users, search, roleFilter]);

  // Whenever filters change the dataset shape, snap back to page 1.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, users.length]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pageIdx = Math.min(currentPage, totalPages);
  const pagedUsers = filteredUsers.slice((pageIdx - 1) * PAGE_SIZE, pageIdx * PAGE_SIZE);

  const stats = useMemo(() => ({
    total: users.length,
    admin: users.filter((u) => normalizeRole(u.roleName) === "admin").length,
    teacher: users.filter((u) => normalizeRole(u.roleName) === "teacher").length,
    student: users.filter((u) => normalizeRole(u.roleName) === "student").length,
  }), [users]);

  const handleDelete = async () => {
    if (!deleteUser || schoolId == null) return;
    setDeleting(true);
    try {
      await apiDelete(`/schools/${schoolId}/users/${deleteUser.id}`);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      setDeleteUser(null);
    } catch (err) {
      alert(err.message || "Устгаж чадсангүй");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen p-6">
        <div className="max-w-6xl mx-auto text-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-xs text-gray-400 mb-1">Нүүр / Хэрэглэгчид</p>
            <h1 className="text-lg font-medium text-gray-900">Хэрэглэгчийн удирдлага</h1>
          </div>
          <Link to="/team4/users/create">
            <button className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium transition-all active:scale-95 shadow-sm">
              <FiPlus size={14} /> Шинэ хэрэглэгч
            </button>
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-4 gap-3 mb-5">
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Нийт хэрэглэгч</p>
            <p className="text-2xl font-medium" style={{ color: "#0C447C" }}>{stats.total}</p>
            <div className="w-8 h-1 rounded mt-2" style={{ background: "#E6F1FB" }} />
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Админ</p>
            <p className="text-2xl font-medium" style={{ color: "#791F1F" }}>{stats.admin}</p>
            <div className="w-8 h-1 rounded mt-2" style={{ background: "#FCEBEB" }} />
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Багш нар</p>
            <p className="text-2xl font-medium" style={{ color: "#085041" }}>{stats.teacher}</p>
            <div className="w-8 h-1 rounded mt-2" style={{ background: "#E1F5EE" }} />
          </div>
          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Оюутнууд</p>
            <p className="text-2xl font-medium" style={{ color: "#3C3489" }}>{stats.student}</p>
            <div className="w-8 h-1 rounded mt-2" style={{ background: "#EEEDFE" }} />
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white border border-gray-100 rounded-xl p-3 mb-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Нэр, имэйл, username, утас…"
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-blue-400"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-blue-400"
            >
              <option value="all">Бүх эрх</option>
              <option value="admin">Админ</option>
              <option value="teacher">Багш</option>
              <option value="student">Оюутан</option>
            </select>
            <div className="text-xs text-gray-500 self-center text-right md:pr-2">
              Нийт {filteredUsers.length} хэрэглэгч
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold uppercase tracking-wider" style={{ width: "6%" }}>№</th>
                <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold uppercase tracking-wider" style={{ width: "32%" }}>Хэрэглэгч</th>
                <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold uppercase tracking-wider" style={{ width: "18%" }}>Эрх</th>
                <th className="px-4 py-3 text-left text-xs text-gray-400 font-semibold uppercase tracking-wider" style={{ width: "22%" }}>Сургууль</th>
                <th className="px-4 py-3 text-right text-xs text-gray-400 font-semibold uppercase tracking-wider" style={{ width: "22%" }}>Үйлдэл</th>
              </tr>
            </thead>
            <tbody>
              {pagedUsers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-gray-400">
                    Хэрэглэгч олдсонгүй
                  </td>
                </tr>
              ) : (
                pagedUsers.map((u, index) => {
                  const rc = roleBadgeStyle(u.roleName);
                  const avatarUrl = getImageUrl(u.picture);
                  return (
                    <tr key={u.id} className="border-t border-gray-50 hover:bg-blue-50/30 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {(pageIdx - 1) * PAGE_SIZE + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt=""
                              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                              onError={(e) => {
                                e.target.style.display = "none";
                                if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                            style={{ background: rc.bg, color: rc.color, display: avatarUrl ? "none" : "flex" }}
                          >
                            {u.last_name?.[0] || ""}{u.first_name?.[0] || ""}
                          </div>
                          <div className="truncate min-w-0">
                            <p className="text-sm font-medium text-gray-800 truncate">
                              {u.last_name} {u.first_name}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-tight"
                          style={{ background: rc.bg, color: rc.color }}
                        >
                          {u.roleName}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500 truncate">
                        {u.schools?.find((s) => String(s.id) === String(schoolId))?.name ||
                          u.schools?.[0]?.name ||
                          "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/team4/users/${u.id}`)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          >
                            <FiEye size={12} /> Харах
                          </button>
                          <button
                            onClick={() => navigate(`/team4/users/${u.id}/edit`)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:bg-gray-100 rounded transition-colors"
                          >
                            <FiEdit2 size={12} /> Засах
                          </button>
                          <button
                            onClick={() => setDeleteUser(u)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs text-red-500 hover:bg-red-50 rounded transition-colors"
                          >
                            <FiTrash2 size={12} /> Устгах
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {filteredUsers.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
              <div className="text-xs text-gray-500">
                {(pageIdx - 1) * PAGE_SIZE + 1}–
                {Math.min(pageIdx * PAGE_SIZE, filteredUsers.length)} / {filteredUsers.length}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={pageIdx === 1}
                  className="px-2 py-1 text-xs rounded border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
                >«</button>
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={pageIdx === 1}
                  className="px-2 py-1 text-xs rounded border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
                >‹</button>
                <span className="px-3 text-xs text-gray-600">{pageIdx} / {totalPages}</span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={pageIdx === totalPages}
                  className="px-2 py-1 text-xs rounded border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
                >›</button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={pageIdx === totalPages}
                  className="px-2 py-1 text-xs rounded border border-gray-200 text-gray-600 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed"
                >»</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {deleteUser && (
        <DeleteModal
          onClose={() => setDeleteUser(null)}
          onConfirm={handleDelete}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default UserList;
