import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem("accessToken");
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

// Avatar компонент (Tailwind ашиглав)
const Avatar = ({ name }) => (
  <div className="w-9 h-9 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center text-blue-500 font-black text-sm uppercase">
    {name?.[0] || "?"}
  </div>
);

// Устгах баталгаажуулах цонх (Modal)
function DeleteDialog({ user, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(user.id);
      onClose();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
      <div className="bg-white rounded-[32px] p-8 w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center mb-6">
          <span className="text-red-500 text-2xl font-black">!</span>
        </div>
        <h2 className="text-xl font-black text-gray-900 mb-2">Хичээлээс хасах уу?</h2>
        <p className="text-gray-400 text-sm mb-6 font-medium">Та энэ хэрэглэгчийг хичээлийн жагсаалтаас хасахдаа итгэлтэй байна уу?</p>
        
        <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-4 mb-8 border-2 border-gray-100">
          <Avatar name={user.name} />
          <div>
            <div className="text-sm font-black text-gray-800">{user.name}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tight">{user.email}</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button 
            onClick={onClose} 
            className="flex-1 px-6 py-3 rounded-2xl text-sm font-black text-gray-400 hover:bg-gray-50 transition-colors uppercase tracking-widest"
          >
            Цуцлах
          </button>
          <button 
            onClick={handleConfirm} 
            disabled={loading}
            className="flex-1 px-6 py-3 rounded-2xl text-sm font-black bg-red-500 text-white shadow-lg shadow-red-100 hover:bg-red-600 active:scale-95 transition-all uppercase tracking-widest"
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
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteUser, setDeleteUser] = useState(null);

  useEffect(() => {
    if (!course_id) return;
    apiFetch(`/courses/${course_id}/users`)
      .then(data => {
        const list = data?.items || (Array.isArray(data) ? data : []);
        setUsers(list.map(u => ({
          id: u.id || u.user_id,
          name: u.full_name || u.name || "Тодорхойгүй",
          email: u.email || "Имэйлгүй",
          role: u.role_name || (u.is_teacher ? "Багш" : "Оюутан"),
          group: u.group_name || "—"
        })));
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [course_id]);

  const confirmDelete = async (id) => {
    await apiFetch(`/courses/${course_id}/users/${id}`, { method: "DELETE" });
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  if (loading) return (
    <div className="flex justify-center items-center h-screen bg-white">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
    </div>
  );

  return (
    <div className="p-8 bg-white min-h-screen font-sans text-gray-800">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Хичээлийн хэрэглэгчид</h1>
          <div className="text-[10px] text-gray-400 mt-2 uppercase tracking-[0.15em] font-bold">
            Нийт <span className="text-blue-500">{users.length}</span> хэрэглэгч бүртгэлтэй байна
          </div>
        </div>
        <button
          onClick={() => navigate(`/team4/courses/${course_id}/users/add`)}
          className="bg-blue-500 text-white px-8 py-3 rounded-2xl text-[11px] font-black uppercase shadow-lg shadow-blue-100 hover:bg-blue-600 active:scale-95 transition-all"
        >
          + Хэрэглэгч нэмэх
        </button>
      </div>

      <div className="bg-white rounded-[32px] border-2 border-gray-50 shadow-sm overflow-hidden text-[12px]">
        <table className="w-full text-left">
          <thead className="bg-gray-50/50 text-gray-400 font-black uppercase text-[9px] tracking-widest">
            <tr>
              <th className="p-6">Хэрэглэгч</th>
              <th className="p-6">Эрх</th>
              <th className="p-6">Бүлэг</th>
              <th className="p-6 text-right">Үйлдэл</th>
            </tr>
          </thead>
          <tbody className="divide-y-2 divide-gray-50">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-blue-50/20 transition-colors">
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
                  <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase border-2 ${
                    u.role.includes("Багш") 
                      ? "bg-orange-50 text-orange-500 border-orange-100" 
                      : "bg-blue-50 text-blue-500 border-blue-100"
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="p-6 font-black text-gray-400 italic">{u.group}</td>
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