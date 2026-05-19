import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import TransferModal from "./TransferModal";

const BASE = "https://todu.mn/bs/lms/v1";
const tok = () => localStorage.getItem("accessToken") || "";

export default function MemberList() {
  const { course_id, group_id } = useParams();
  const navigate = useNavigate();

  const [deleteUserId, setDeleteUserId] = useState(null);
  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState([]);
  const [attMap, setAttMap] = useState({});
  const [subMap, setSubMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchAll = useCallback(async () => {
    if (!tok()) return;
    setLoading(true);
    const headers = { Authorization: `Bearer ${tok()}` };

    try {
      const [groupRes, usersRes, attRes, subRes] = await Promise.all([
        fetch(`${BASE}/groups/${group_id}`, { headers }),
        fetch(`${BASE}/courses/${course_id}/users`, { headers }),
        fetch(`${BASE}/courses/${course_id}/gradebook/attendances`, { headers }),
        fetch(`${BASE}/courses/${course_id}/gradebook/submissions`, { headers }),
      ]);

      const groupData = await groupRes.json();
      const usersData = await usersRes.json();
      const attData = await attRes.json();
      const subData = await subRes.json();

      setGroupName(groupData?.name || `Бүлэг #${group_id}`);
      const filtered = (usersData?.items || []).filter(u => String(u.group_id) === String(group_id));
      setMembers(filtered);

      const am = {};
      (attData?.items || []).forEach(a => { am[a.user_id] = (am[a.user_id] || 0) + 1; });
      setAttMap(am);

      const sm = {};
      (subData?.items || []).forEach(s => { sm[s.user_id] = (sm[s.user_id] || 0) + 1; });
      setSubMap(sm);

    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [course_id, group_id]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const confirmRemove = async () => {
    if (!deleteUserId) return;
    try {
      await fetch(`${BASE}/courses/${course_id}/users/${deleteUserId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${tok()}` },
      });
      setDeleteUserId(null); 
      fetchAll(); 
    } catch (e) {
      console.error(e);
      alert("Хасахад алдаа гарлаа");
    }
  };

  const attColor = (n) => n >= 8 ? "text-green-600 bg-green-50" : n >= 5 ? "text-yellow-600 bg-yellow-50" : "text-red-500 bg-red-50";

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(`/team4/courses/${course_id}/groups`)}
            className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all text-gray-400 font-bold"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-800">{groupName}</h1>
            <p className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
              Нийт {members.length} оюутан
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-20 flex justify-center"><div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>
          ) : members.length === 0 ? (
            <div className="p-20 text-center text-gray-400 font-medium text-sm italic">Оюутан байхгүй байна.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Оюутны нэр</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ирц</th>
                  <th className="px-6 py-4 text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Даалгавар</th>
                  <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Үйлдэл</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {members.map((m) => {
                  const lastName = m.user?.last_name || "";
                  const firstName = m.user?.first_name || "Тодорхойгүй";
                  const fullName = `${lastName} ${firstName}`.trim();

                  return (
                    <tr key={m.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-[10px] font-black text-blue-500 border border-blue-100 shrink-0">
                            {firstName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-black text-gray-800 text-sm tracking-tight">
                              {fullName}
                            </div>
                            <div className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                              {m.user?.email || `ID: ${m.user_id}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-black ${attColor(attMap[m.user_id] || 0)}`}>
                          {attMap[m.user_id] || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-black bg-gray-50 text-gray-500 border border-gray-100">
                          {subMap[m.user_id] || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex gap-2 justify-end">
                          <button 
                            onClick={() => setSelectedUser(m)} 
                            className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-xl transition-all"
                          >
                            Шилжүүлэх
                          </button>
                          <button 
                            onClick={() => setDeleteUserId(m.user_id)} 
                            className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
                          >
                            Хасах
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {deleteUserId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
          <div className="bg-white rounded-[40px] p-10 max-w-sm w-full shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-50 rounded-3xl flex items-center justify-center mb-6 mx-auto">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Бүлгээс хасах уу?</h3>
            <p className="text-gray-400 text-sm font-medium mb-8">
              Энэ оюутныг тухайн бүлгээс хасахдаа итгэлтэй байна уу?
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteUserId(null)} 
                className="flex-1 py-4 bg-gray-50 text-gray-400 rounded-2xl font-black text-[11px] uppercase hover:bg-gray-100 transition-all"
              >
                Цуцлах
              </button>
              <button 
                onClick={confirmRemove} 
                className="flex-1 py-4 bg-red-500 text-white rounded-2xl font-black text-[11px] uppercase shadow-lg shadow-red-100 hover:bg-red-600 transition-all"
              >
                Тийм
              </button>
            </div>
          </div>
        </div>
      )}
      {selectedUser && (
        <TransferModal
          member={selectedUser}
          course_id={course_id}
          currentGroupId={group_id}
          onClose={() => setSelectedUser(null)}
          onSuccess={() => { setSelectedUser(null); fetchAll(); }}
        />
      )}
    </div>
  );
}