import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";


async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("accessToken") || localStorage.getItem("access_token");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;

  const res = await fetch(`${BASE_URL}${cleanPath}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Алдаа гарлаа");
  return data;
}

const Avatar = ({ name }) => (
  <div className="w-9 h-9 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-500 font-black text-sm uppercase">
    {name?.[0] || "?"}
  </div>
);


function DeleteDialog({ user, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(user.id);
      onClose();
    } catch (err) {
      alert("Хасахад алдаа гарлаа: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
      <div className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl">
        <h2 className="text-xl font-black text-gray-900 mb-2">Хичээлээс хасах уу?</h2>
        <p className="text-gray-400 text-sm mb-6">Та энэ хэрэглэгчийг жагсаалтаас хасахдаа итгэлтэй байна уу?</p>

        <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-4 mb-8 border-2 border-gray-100">
          <Avatar name={user.name} />
          <div>
            <div className="text-sm font-black text-gray-800">{user.name}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase">{user.email}</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 px-6 py-3 rounded-2xl text-sm font-black text-gray-400 uppercase">Цуцлах</button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex-1 px-6 py-3 rounded-2xl text-sm font-black bg-red-500 text-white shadow-lg shadow-red-100 hover:bg-red-600 transition-all uppercase"
          >
            {loading ? "..." : "Хасах"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CourseUsers() {
  const { course_id } = useParams();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteUser, setDeleteUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const schoolId = localStorage.getItem("selectedSchoolId") || "2";
    apiFetch(`/schools/${schoolId}/courses?limit=1000`)
      .then(data => setCourses(data?.items || []))
      .catch(err => console.error("Courses load error:", err));
  }, []);

  useEffect(() => {
    if (!course_id) return;
    setLoading(true);
    apiFetch(`/courses/${course_id}/users`)
      .then(data => {
        const list = data?.items || [];
        const formatted = list.map(u => ({
          id: u.id,
          user_id: u.user_id,
          name: u.user ? `${u.user.last_name} ${u.user.first_name}` : "Тодорхойгүй",
          email: u.user?.email || "Имэйлгүй",
          role: u.user?.is_teacher ? "Багш" : "Оюутан",
          group: u.group?.name || "—",
          attendance: "0%"
        }));
        setUsers(formatted);
      })
      .catch(err => console.error("Users load error:", err))
      .finally(() => setLoading(false));
  }, [course_id]);


  const confirmDelete = async (id) => {
    try {
      await apiFetch(`/courses/${course_id}/users/${id}`, {
        method: "DELETE",
        body: JSON.stringify({})
      });

      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      console.error("Устгахад алдаа гарлаа:", err);
      alert("Хэрэглэгчийг хасаж чадсангүй.");
    }
  };

  // Хайлт хийх (нэр болон имэйлээр)
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-20 text-center font-black text-blue-500 animate-pulse">УНШИЖ БАЙНА...</div>;

  return (
    <div className="p-8 bg-white min-h-screen font-sans">
      {/* Header хэсэг */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-4">Хичээлийн хэрэглэгчид</h1>
          <div className="flex items-center gap-3 bg-gray-50 p-2 px-4 rounded-2xl border-2 border-gray-100">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Хичээл:</span>
            <select
              value={course_id}
              onChange={(e) => navigate(`/team4/courses/${e.target.value}/users`)}
              className="bg-transparent border-none outline-none text-sm font-black text-blue-600 cursor-pointer min-w-[200px]"
            >
              {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="bg-blue-500 text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase shadow-lg shadow-blue-100 hover:bg-blue-600 transition-all active:scale-95">Хайх</button>
          <button
            onClick={() => navigate(`/team4/courses/${course_id}/users/add`)}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl text-[11px] font-black uppercase shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
          >
            + Нэмэх
          </button>
        </div>
      </div>

      <div className="flex gap-8 mb-8 border-b-2 border-gray-50 overflow-x-auto">
        {["БҮГД", "ОЮУТАН", "БАГШ"].map((tab, i) => (
          <button key={tab} className={`pb-4 text-[11px] font-black tracking-widest uppercase transition-all ${i === 0 ? "text-blue-500 border-b-4 border-blue-500" : "text-gray-300"}`}>
            {tab} ({i === 0 ? users.length : i === 1 ? users.filter(u => u.role === "Оюутан").length : users.filter(u => u.role === "Багш").length})
          </button>
        ))}
      </div>

      <div className="mb-8">
        <input
          type="text"
          placeholder="Нэр эсвэл имэйлээр шүүх..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full max-w-md bg-gray-50 border-2 border-gray-100 rounded-2xl px-6 py-4 text-sm font-bold outline-none focus:border-blue-200 transition-all"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-[32px] border-2 border-gray-50 overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black uppercase text-[10px] tracking-widest">
            <tr>
              <th className="p-6">Хэрэглэгч</th>
              <th className="p-6">Эрх</th>
              <th className="p-6">Бүлэг</th>
              <th className="p-6">Ирц</th>
              <th className="p-6 text-right">Үйлдэл</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-gray-50">
            {filteredUsers.map(u => (
              <tr key={u.id} className="hover:bg-blue-50/20 transition-colors group">
                <td className="p-6">
                  <div className="flex items-center gap-4">
                    <Avatar name={u.name} />
                    <div>
                      <div className="font-black text-gray-800 text-sm">{u.name}</div>
                      <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-6">
                  <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase border-2 ${u.role === "Багш" ? "bg-orange-50 text-orange-500 border-orange-100" : "bg-blue-50 text-blue-500 border-blue-100"}`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-6 font-black text-gray-500 italic">{u.group}</td>
                <td className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500" style={{ width: u.attendance }}></div>
                    </div>
                    <span className="text-[11px] font-black text-gray-800">{u.attendance}</span>
                  </div>
                </td>
                <td className="p-6 text-right">
                  <button
                    onClick={() => setDeleteUser(u)}
                    className="text-gray-300 hover:text-red-500 font-black uppercase text-[10px] transition-colors"
                  >
                    Хасах
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="p-20 text-center text-gray-300 font-black uppercase tracking-widest">Ийм хэрэглэгч олдсонгүй</div>
        )}
      </div>

      {deleteUser && (
        <DeleteDialog
          user={deleteUser}
          onClose={() => setDeleteUser(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}