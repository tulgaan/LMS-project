import { useState } from "react";

const BASE = "https://todu.mn/bs/lms/v1";
const tok = () => localStorage.getItem("accessToken") || "";

export default function CreateGroupModal({ course_id, groupCount, onClose, onSuccess }) {
  const [name, setName] = useState(`${(groupCount || 0) + 1}-р бүлэг`);
  const [priority, setPriority] = useState((groupCount || 0) + 1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) { setError("Нэр оруулна уу"); return; }
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE}/courses/${course_id}/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tok()}`,
        },
        body: JSON.stringify({ name: name.trim(), priority: String(priority) }),
      });

      if (res.ok || res.status === 201) {
        onSuccess();
        onClose();
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d?.cause?.includes("ORA-02291") ? "Курс олдсонгүй." : d?.message || `Алдаа: ${res.status}`);
      }
    } catch {
      setError("Сервертэй холбогдож чадсангүй");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-white w-full max-w-sm rounded-xl p-6 shadow-xl">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-gray-800">Шинэ бүлэг үүсгэх</h2>
          <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide font-medium">
            Course ID: {course_id}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wide ml-1">
              Бүлгийн нэр
            </label>
            <input
              autoFocus
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 mt-1.5 focus:border-blue-500 outline-none font-medium text-gray-700 transition-all text-sm"
              placeholder="1-р бүлэг"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleCreate()}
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
              onChange={e => setPriority(e.target.value)}
            />
          </div>

          {error && (
            <div className="bg-red-50 rounded-lg px-4 py-2 border border-red-100">
              <p className="text-red-500 text-[11px] font-medium whitespace-pre-line">{error}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleCreate}
              disabled={loading}
              className="flex-1 bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-all"
            >
              {loading ? "Үүсгэж байна..." : "Үүсгэх"}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-gray-400 font-bold text-xs hover:text-gray-600 transition-colors"
            >
              Цуцлах
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}