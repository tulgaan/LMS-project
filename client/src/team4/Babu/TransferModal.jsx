import { useState, useEffect } from "react";

const BASE = "https://todu.mn/bs/lms/v1";
const tok = () => localStorage.getItem("accessToken") || "";

export default function TransferModal({ member, course_id, currentGroupId, onClose, onSuccess }) {
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${BASE}/courses/${course_id}/groups`, {
      headers: { Authorization: `Bearer ${tok()}` },
    })
      .then(r => r.json())
      .then(d => {
        setGroups((d?.items || []).filter(g => String(g.id) !== String(currentGroupId)));
      })
      .catch(e => console.error(e));
  }, [course_id, currentGroupId]);

  const handleTransfer = async () => {
    if (!selectedGroupId) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/courses/${course_id}/users/${member.user_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tok()}`,
        },
        body: JSON.stringify({ group_id: String(selectedGroupId) }),
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d?.message || "Шилжүүлэхэд алдаа гарлаа.");
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
      <div className="bg-white w-full max-w-sm rounded-xl p-6 shadow-xl">
        <div className="text-center mb-6">
          <h2 className="text-lg font-bold text-gray-800">Шилжүүлэх</h2>
          <p className="text-[11px] text-gray-400 mt-1 font-medium">
            {member?.["{}user"] || member?.user_id}
          </p>
        </div>

        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Очих бүлэг</label>
        <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
          {groups.map(g => (
            <div
              key={g.id}
              onClick={() => setSelectedGroupId(g.id)}
              className={`p-3 rounded-lg border cursor-pointer transition-all flex justify-between items-center ${
                selectedGroupId === g.id ? "border-blue-500 bg-blue-50" : "border-gray-100 hover:bg-gray-50"
              }`}
            >
              <span className={`text-xs font-bold ${selectedGroupId === g.id ? "text-blue-600" : "text-gray-600"}`}>{g.name}</span>
              {selectedGroupId === g.id && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
            </div>
          ))}
        </div>

        {error && <p className="text-red-500 text-[10px] font-bold mt-4 bg-red-50 p-2 rounded text-center">{error}</p>}

        <div className="flex gap-2 mt-6">
          <button
            onClick={handleTransfer}
            disabled={!selectedGroupId || loading}
            className="flex-1 bg-blue-500 text-white py-2.5 rounded-lg font-bold hover:bg-blue-600 disabled:opacity-50 transition-all text-xs"
          >
            {loading ? "..." : "Шилжүүлэх"}
          </button>
          <button onClick={onClose} className="px-4 py-2.5 text-gray-400 font-bold text-xs hover:text-gray-600 transition-colors">
            Цуцлах
          </button>
        </div>
      </div>
    </div>
  );
}