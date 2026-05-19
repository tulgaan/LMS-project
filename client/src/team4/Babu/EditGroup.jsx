import { useState } from "react";

const BASE = "https://todu.mn/bs/lms/v1";
const tok = () => localStorage.getItem("accessToken") || "";

export default function EditGroup({ group, course_id, onClose, onSuccess }) {
  const [name, setName] = useState(group.name);
  const [priority, setPriority] = useState(group.priority || 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpdate = async () => {
    if (!name.trim()) { setError("Нэр хоосон байж болохгүй"); return; }
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/groups/${group.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tok()}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          priority: String(priority),
          course_id: String(course_id),
        }),
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d?.message || `Алдаа: ${res.status}`);
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`"${group.name}" бүлгийг устгах уу?`)) return;
    setLoading(true);
    try {
      await fetch(`${BASE}/groups/${group.id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${tok()}` },
      });
      onSuccess();
      onClose();
    } catch {
      setError("Устгахад алдаа гарлаа.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-white w-full max-w-sm rounded-xl p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-800 mb-1">Бүлэг засах</h2>
        <p className="text-[10px] text-gray-400 uppercase tracking-wide mb-5 font-medium">ID: {group.id}</p>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide ml-1">
              Бүлгийн нэр
            </label>
            <input
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 mt-1.5 focus:border-blue-500 outline-none font-medium text-gray-700 transition-all text-sm"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleUpdate()}
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide ml-1">
              Эрэмбэ (priority)
            </label>
            <input
              type="number"
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 mt-1.5 focus:border-blue-500 outline-none font-medium text-gray-700 transition-all text-sm"
              value={priority}
              min={1}
              onChange={e => setPriority(Number(e.target.value))}
            />
          </div>

          {error && (
            <div className="bg-red-50 rounded-lg px-4 py-2 border border-red-100">
              <p className="text-red-500 text-[11px] font-medium">{error}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={handleUpdate}
              disabled={loading}
              className="flex-1 bg-blue-500 text-white py-2.5 rounded-lg font-bold hover:bg-blue-600 disabled:opacity-50 transition-all text-xs"
            >
              {loading ? "Хадгалж байна..." : "Хадгалах"}
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-3 py-2.5 border border-red-100 text-red-400 rounded-lg font-bold text-xs hover:bg-red-50 transition-all"
              title="Устгах"
            >
              Устгах
            </button>
            <button
              onClick={onClose}
              disabled={loading}
              className="px-3 py-2.5 text-gray-400 font-bold text-xs hover:text-gray-600 transition-colors"
            >
              Цуцлах
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}