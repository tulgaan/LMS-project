import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import CreateGroupModal from "./CreateGroupModal";
import EditGroup from "./EditGroup";
import { FiTrash2, FiAlertTriangle, FiEdit2, FiChevronDown } from "react-icons/fi";

const API_URL = "https://todu.mn/bs/lms/v1";
const getToken = () => localStorage.getItem("accessToken") || "";

export default function GroupList() {
  const { course_id: urlCourseId } = useParams();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(null);
  const [groups, setGroups] = useState([]);
  const [users, setUsers] = useState([]);
  const [courseName, setCourseName] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [error, setError] = useState("");
  const [deleteId, setDeleteId] = useState(null);

  const fetchCourses = useCallback(async () => {
    const token = getToken();
    const schoolId = localStorage.getItem("selectedSchoolId") || "2";
    try {
      const res = await fetch(`${API_URL}/schools/${schoolId}/courses?limit=1000`, {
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

  const fetchAllData = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setError("Та дахин нэвтэрнэ үү");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = { Authorization: `Bearer ${token}` };
      let realCourseId = urlCourseId;

      if (!realCourseId || realCourseId === "1") {
        const schoolId = localStorage.getItem("selectedSchoolId") || "2";
        const res = await fetch(`${API_URL}/schools/${schoolId}/courses`, { headers });
        const data = await res.json();
        if (data?.items?.length > 0) {
          realCourseId = data.items[0].id;
          navigate(`/team4/courses/${realCourseId}/groups`, { replace: true });
        }
      }

      setCourseId(realCourseId);

      const [courseRes, groupsRes, usersRes] = await Promise.all([
        fetch(`${API_URL}/courses/${realCourseId}`, { headers }),
        fetch(`${API_URL}/courses/${realCourseId}/groups`, { headers }),
        fetch(`${API_URL}/courses/${realCourseId}/users`, { headers }),
      ]);

      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourseName(courseData?.name || "");
      }

      const groupsData = await groupsRes.json();
      const usersData = await usersRes.json();

      setGroups((groupsData?.items || []).sort((a, b) => Number(a.priority) - Number(b.priority)));
      setUsers(usersData?.items || []);

    } catch (err) {
      setError("Мэдээлэл татахад алдаа гарлаа");
    } finally {
      setLoading(false);
    }
  }, [urlCourseId, navigate]);

  useEffect(() => {
    fetchCourses();
    fetchAllData();
  }, [fetchCourses, fetchAllData]);

  const handleCourseChange = (e) => {
    const newId = e.target.value;
    navigate(`/team4/courses/${newId}/groups`);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const response = await fetch(`${API_URL}/groups/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (response.ok) {
        fetchAllData();
        setDeleteId(null);
      } else {
        alert("Устгахад алдаа гарлаа");
      }
    } catch {
      alert("Сервертэй холбогдож чадсангүй");
    }
  };

  const getInitials = (userObj) => {
    const name = userObj?.user?.first_name || userObj?.name || "?";
    return name.charAt(0).toUpperCase();
  };

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  if (error) return <div className="p-10 text-center font-medium text-red-500">{error}</div>;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">

        {/* Толгой хэсэг */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 mb-3">Бүлгийн удирдлага</h1>
            <div className="relative inline-block">
              <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg px-3 py-2 hover:border-blue-400 transition cursor-pointer shadow-sm">
                <span className="text-sm font-medium text-gray-500">Хичээл:</span>
                <select
                  value={courseId || ""}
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

          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/team4/courses/${courseId}/report`)}
              className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition shadow-sm"
            >
              Тайлан харах
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition shadow-sm"
            >
              + Бүлэг нэмэх
            </button>
          </div>
        </div>

        {/* Агуулгын хэсэг */}
        {loading ? (
          <div className="py-20 text-center text-blue-600 font-medium animate-pulse">
            Мэдээллийг ачаалж байна...
          </div>
        ) : groups.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-gray-300 rounded-xl bg-white">
            <p className="text-gray-500 font-medium">Бүлэг олдсонгүй</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => {
              const members = users.filter(u => Number(u.group_id) === Number(group.id));
              const visibleMembers = members.slice(0, 4);

              return (
                <div key={group.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition group">
                  <div className="flex justify-between items-start mb-5">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{group.name}</h3>
                      <div className="text-xs text-gray-500 mt-1">Priority: {group.priority || 0}</div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditingGroup(group)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition"><FiEdit2 size={16} /></button>
                      <button onClick={() => setDeleteId(group.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition"><FiTrash2 size={16} /></button>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mb-5 flex items-center justify-between border border-gray-100">
                    <div className="flex -space-x-2">
                      {visibleMembers.map((m, i) => (
                        <div key={m.id} className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-sm" style={{ background: COLORS[i % COLORS.length] }}>
                          {getInitials(m)}
                        </div>
                      ))}
                      {members.length > 4 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 shadow-sm">
                          +{members.length - 4}
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-base font-bold text-gray-800">{members.length}</div>
                      <div className="text-xs text-gray-500">Оюутан</div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/team4/courses/${courseId}/groups/${group.id}/users`)}
                    className="w-full py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:border-blue-500 hover:text-blue-600 transition"
                  >
                    Гишүүдийг удирдах
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Модалууд */}
      {showCreateModal && <CreateGroupModal course_id={courseId} groupCount={groups.length} onClose={() => setShowCreateModal(false)} onSuccess={() => { setShowCreateModal(false); fetchAllData(); }} />}
      {editingGroup && <EditGroup group={editingGroup} course_id={courseId} onClose={() => setEditingGroup(null)} onSuccess={() => { setEditingGroup(null); fetchAllData(); }} />}

      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-lg text-center">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 mx-auto">
              <FiAlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Бүлэг устгах уу?</h3>
            <p className="text-gray-500 text-sm mb-6">Энэ бүлгийг устгаснаар доторх гишүүд бүлэггүй болно. Та итгэлтэй байна уу?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition">Цуцлах</button>
              <button onClick={confirmDelete} className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition">Тийм, устга</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}