import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiChevronDown } from "react-icons/fi";

const BASE = "https://todu.mn/bs/lms/v1";
const tok = () => localStorage.getItem("accessToken") || "";

export default function Report() {
  const { course_id } = useParams();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState(null);
  const [stats, setStats] = useState([]);
  const [detail, setDetail] = useState([]);
  const [summary, setSummary] = useState({ groups: 0, students: 0, maxAtt: 0, minAtt: 0 });

  // Хичээлүүдийн жагсаалтыг татах
  const fetchCourses = useCallback(async () => {
    const token = tok();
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
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      if (!course_id) return;

      setLoading(true);
      const headers = { Authorization: `Bearer ${tok()}` };

      try {
        const [courseRes, groupsRes, usersRes, attRes, subRes] = await Promise.all([
          fetch(`${BASE}/courses/${course_id}`, { headers }),
          fetch(`${BASE}/courses/${course_id}/groups`, { headers }),
          fetch(`${BASE}/courses/${course_id}/users`, { headers }),
          fetch(`${BASE}/courses/${course_id}/gradebook/attendances`, { headers }),
          fetch(`${BASE}/courses/${course_id}/gradebook/submissions`, { headers }),
        ]);

        const courseData = await courseRes.json();
        const groups = (await groupsRes.json())?.items || [];
        const users = (await usersRes.json())?.items || [];
        const attItems = (await attRes.json())?.items || [];
        const subItems = (await subRes.json())?.items || [];

        setCourse(courseData);

        const groupStats = groups.map(g => {
          const mems = users.filter(u => u.group_id === g.id);
          const userIds = new Set(mems.map(u => u.user_id));
          const att = attItems.filter(a => userIds.has(a.user_id)).length;
          const avgAtt = mems.length ? Math.round((att / (mems.length * 5)) * 100) : 0; // Жишээ бодолт
          return { ...g, memberCount: mems.length, avgAtt };
        });

        setStats(groupStats);

        const attVals = groupStats.map(g => g.avgAtt);
        setSummary({
          groups: groups.length,
          students: users.length,
          maxAtt: attVals.length ? Math.max(...attVals) : 0,
          minAtt: attVals.length ? Math.min(...attVals) : 0,
        });

        setDetail(users.slice(0, 6).map(u => ({
          id: u.user_id,
          name: u.user ? `${u.user.last_name || ""} ${u.user.first_name || ""}`.trim() : `Оюутан #${u.user_id}`,
          att: attItems.filter(a => a.user_id === u.user_id).length,
          sub: subItems.filter(s => s.user_id === u.user_id).length,
          grpName: groups.find(g => g.id === u.group_id)?.name || "—"
        })));
      } catch (e) {
        console.error("Stats fetch error:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [course_id]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleCourseChange = (e) => {
    const newId = e.target.value;
    navigate(`/team4/courses/${newId}/report`);
  };

  const attColor = (n) => n >= 4 ? "text-green-600" : n >= 2 ? "text-yellow-600" : "text-red-500";

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto bg-gray-50 min-h-screen">
      {/* Толгой хэсэг */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight mb-3">Статистик тайлан</h1>

          <div className="relative inline-block">
            <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 hover:border-blue-400 transition cursor-pointer shadow-sm">
              <span className="text-sm font-medium text-gray-500">Хичээл:</span>
              <select
                value={course_id || ""}
                onChange={handleCourseChange}
                className="appearance-none bg-transparent outline-none text-sm font-semibold text-gray-800 cursor-pointer min-w-[180px] pr-6"
              >
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <FiChevronDown className="absolute right-3 text-gray-500 pointer-events-none" />
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate(`/team4/courses/${course_id}/groups`)}
          className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition shadow-sm"
        >
          ← Буцах
        </button>
      </div>

      {/* Агуулгын хэсэг */}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="font-medium text-gray-500 text-sm">Мэдээллийг ачаалж байна...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Нийт бүлэг", val: summary.groups, color: "text-gray-800" },
              { label: "Нийт оюутан", val: summary.students, color: "text-blue-600" },
              { label: "Макс Ирц", val: summary.maxAtt + "%", color: "text-green-600" },
              { label: "Мин Ирц", val: summary.minAtt + "%", color: "text-red-500" },
            ].map((s, i) => (
              <div key={i} className="border border-gray-200 rounded-xl p-5 bg-white shadow-sm text-center">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{s.label}</span>
                <div className={`text-2xl font-bold mt-2 ${s.color}`}>{s.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <h3 className="font-semibold text-gray-800 text-xs uppercase tracking-wide mb-6">Бүлгийн ирц</h3>
              <div className="space-y-6">
                {stats.length > 0 ? stats.map(g => (
                  <div key={g.id}>
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-gray-600">{g.name}</span>
                      <span className="text-blue-600 font-bold">{g.avgAtt}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all duration-1000" style={{ width: `${g.avgAtt}%` }} />
                    </div>
                  </div>
                )) : (
                  <div className="text-sm text-gray-400 text-center py-4">Бүлэг олдсонгүй</div>
                )}
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
              <h3 className="font-semibold text-gray-800 text-xs uppercase tracking-wide mb-6">Сүүлд нэмэгдсэн</h3>
              <div className="divide-y divide-gray-100">
                {detail.length > 0 ? detail.map((u, i) => (
                  <div key={u.id} className="flex justify-between items-center py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">{i + 1}</div>
                      <div>
                        <span className="text-sm font-semibold text-gray-800 block">{u.name}</span>
                        <span className="text-xs text-gray-500">{u.grpName}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs font-bold ${attColor(u.att)}`}>Ирц: {u.att}</span>
                    </div>
                  </div>
                )) : (
                  <div className="text-sm text-gray-400 text-center py-4">Оюутан олдсонгүй</div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}