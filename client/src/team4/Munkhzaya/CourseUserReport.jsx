import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BASE = "https://todu.mn/bs/lms/v1";
const getToken = () => localStorage.getItem("accessToken") || localStorage.getItem("access_token") || "";

export default function CourseUserReport() {
  const { course_id } = useParams();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groupFilter, setGroupFilter] = useState("");

  // Хичээлүүдийн жагсаалт татах
  useEffect(() => {
    const fetchCourses = async () => {
      const token = getToken();
      const schoolId = localStorage.getItem("selectedSchoolId") || "2";
      try {
        const res = await fetch(`${BASE}/schools/${schoolId}/courses?limit=1000`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setCourses(data?.items || []);
        }
      } catch (err) {
        console.error("Courses fetch error:", err);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      const token = getToken();
      const headers = { Authorization: `Bearer ${token}` };
      try {
        const [courseRes, usersRes] = await Promise.all([
          fetch(`${BASE}/courses/${course_id}`, { headers }),
          fetch(`${BASE}/courses/${course_id}/users`, { headers }),
        ]);

        if (courseRes.ok) {
          const d = await courseRes.json();
          setCourseName(d.name || "Хичээл");
          setCourseCode(d.code || "");
        }

        if (usersRes.ok) {
          const d = await usersRes.json();
          const items = d?.items || (Array.isArray(d) ? d : []);
          setUsers(
            items.map((u) => ({
              id: u.id || u.user_id,
              name: u.full_name || u.name || (u.user?.full_name) || "Тодорхойгүй",
              role: u.role_name || (u.is_teacher ? "Багш" : "Оюутан"),
              group: u.group_name || u.group?.name || "",
              attendance: typeof u.attendance_percent === "number" ? u.attendance_percent : (u.attendance || 0),
            }))
          );
        } else {
          setError("Мэдээлэл татаж чадсангүй.");
        }
      } catch {
        setError("Сервертэй холбогдоход алдаа гарлаа.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [course_id]);

  const groups = useMemo(() => {
    const set = new Set(users.map((u) => u.group).filter(Boolean));
    return Array.from(set);
  }, [users]);

  const filtered = useMemo(() => {
    if (!groupFilter) return users;
    return users.filter((u) => u.group === groupFilter);
  }, [users, groupFilter]);

  const students = filtered.filter((u) => !u.role.includes("Багш"));
  const teachers = filtered.filter((u) => u.role.includes("Багш"));
  const avgAtt = students.length
    ? Math.round(students.reduce((s, u) => s + u.attendance, 0) / students.length)
    : 0;

  const attBuckets = [
    { label: "90% дээш", min: 90, max: 101, color: "#22c55e" },
    { label: "70–90%", min: 70, max: 90, color: "#3b82f6" },
    { label: "50–70%", min: 50, max: 70, color: "#eab308" },
    { label: "50% доош", min: 0, max: 50, color: "#ef4444" },
  ].map((b) => ({
    ...b,
    count: students.filter((u) => u.attendance >= b.min && u.attendance < b.max).length,
  }));
  const maxBucket = Math.max(...attBuckets.map((b) => b.count), 1);

  const groupStats = groups.map((g) => {
    const gs = students.filter((u) => u.group === g);
    return {
      name: g,
      count: gs.length,
      avg: gs.length ? Math.round(gs.reduce((s, u) => s + u.attendance, 0) / gs.length) : 0,
    };
  });

  const handleCSV = () => {
    const rows = [
      ["Нэр", "Эрх", "Бүлэг", "Ирц (%)"],
      ...filtered.map((u) => [u.name, u.role, u.group || "—", u.attendance]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `course_${course_id}_users.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 bg-gray-50">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
      <div className="bg-white rounded-lg p-8 border border-gray-200 text-center max-w-md">
        <h2 className="text-xl font-bold text-gray-800 mb-2">Алдаа гарлаа</h2>
        <p className="text-gray-500 mb-6 text-sm">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-all">
          Дахин оролдох
        </button>
      </div>
    </div>
  );

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between mb-8 pb-5 border-b border-gray-200 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              Хичээлийн хэрэглэгчийн тайлан
            </h1>
            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 hover:border-blue-400 transition cursor-pointer shadow-sm">
              <span className="text-sm font-medium text-gray-500">Хичээл:</span>
              <select
                value={course_id || ""}
                onChange={(e) => navigate(`/team4/courses/${e.target.value}/CourseUserReport`)}
                className="appearance-none bg-transparent outline-none text-sm font-semibold text-gray-800 cursor-pointer min-w-[180px]"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-xs font-medium outline-none focus:border-blue-500 transition-all"
            >
              <option value="">Бүх бүлэг</option>
              {groups.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button
              onClick={handleCSV}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-xs font-medium hover:bg-blue-600 transition-all"
            >
              CSV татах
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Нийт хэрэглэгч", value: filtered.length, color: "text-gray-900" },
            { label: "Оюутан", value: students.length, color: "text-blue-500" },
            { label: "Дундаж ирц", value: `${avgAtt}%`, color: "text-green-600" },
            { label: "Багш", value: teachers.length, color: "text-amber-500" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-gray-200 rounded-lg p-5">
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-400 font-medium uppercase tracking-widest mt-2">{s.label}</div>
            </div>
          ))}
        </div>


        <div className="grid grid-cols-2 gap-4">


          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="text-sm font-bold text-gray-800 mb-5">Ирцийн хуваарилалт</div>
            <div className="space-y-4">
              {attBuckets.map((b) => (
                <div key={b.label} className="flex items-center gap-3">
                  <div className="text-xs text-gray-400 font-medium w-20 shrink-0">{b.label}</div>
                  <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${Math.round((b.count / maxBucket) * 100)}%`,
                        background: b.color,
                      }}
                    />
                  </div>
                  <div className="text-xs font-bold text-gray-600 w-16 text-right shrink-0">
                    {b.count} оюутан
                  </div>
                </div>
              ))}
            </div>
          </div>


          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="text-sm font-bold text-gray-800 mb-5">Бүлгээр харцуулалт</div>
            {groupStats.length === 0 ? (
              <div className="text-xs text-gray-400 font-medium uppercase text-center py-10">Бүлэг байхгүй</div>
            ) : (
              <div className="space-y-3">
                {groupStats.map((g) => (
                  <div key={g.name} className="bg-white rounded-lg px-5 py-4 border border-gray-200 flex justify-between items-center hover:shadow-md transition-all">
                    <div>
                      <div className="text-sm font-bold text-gray-800">{g.name}</div>
                      <div className="text-xs text-gray-400 font-medium mt-0.5">{g.count} оюутан</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-xl font-bold ${g.avg >= 75 ? "text-green-600" : "text-amber-500"}`}>
                        {g.avg}%
                      </div>
                      <div className="text-[10px] text-gray-400 font-medium uppercase">дундаж ирц</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}