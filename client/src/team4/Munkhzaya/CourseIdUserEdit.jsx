import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";

const BASE = "https://todu.mn/bs/lms/v1";
const getToken = () => localStorage.getItem("accessToken") || "";

export default function CourseUserEdit() {
  const { course_id } = useParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState({});
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (search.length < 2) {
      setCandidates([]);
      return;
    }
    const delay = setTimeout(async () => {
      setSearching(true);
      setError("");
      const token = getToken();
      try {
        const res = await fetch(
          `${BASE}/users?q=${encodeURIComponent(search)}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.ok) {
          const data = await res.json();
          const items = data?.items || data?.data || data?.results || (Array.isArray(data) ? data : []);
          setCandidates(items);
        } else {
          setError("Хайлт амжилтгүй боллоо.");
        }
      } catch (err) {
        setError("Сервертэй холбогдоход алдаа гарлаа.");
      } finally {
        setSearching(false);
      }
    }, 500);
    return () => clearTimeout(delay);
  }, [search]);

  const toggleSelect = (id) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const handleSave = async () => {
    const ids = Object.keys(selected)
      .filter((id) => selected[id])
      .map(Number);

    if (ids.length === 0) {
      setError("Хэрэглэгч сонгоно уу.");
      return;
    }

    setLoading(true);
    setError("");
    const token = getToken();

    try {
      const results = await Promise.all(
        ids.map((user_id) =>
          fetch(`${BASE}/courses/${course_id}/users`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ user_id }),
          })
        )
      );

      const allOk = results.every((r) => r.ok || r.status === 201 || r.status === 409);

      if (allOk) {
        setSuccess(true);
        setTimeout(() => navigate(-1), 1200);
      } else {
        setError("Зарим хэрэглэгчийг нэмэхэд алдаа гарлаа.");
      }
    } catch (err) {
      setError("Сервер алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !success) return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-xl mx-auto">
        
        <div className="flex justify-between items-center mb-8 pb-5 border-b border-gray-200">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Хэрэглэгч нэмэх</h1>
            <p className="text-xs text-gray-400 mt-1 font-medium">
              Курс ID: {course_id} · Хайх болон сонгох
            </p>
          </div>
          <button 
            onClick={() => navigate(-1)} 
            className="px-4 py-2 border border-gray-200 text-gray-500 rounded-lg font-medium hover:border-gray-400 transition-all text-xs"
          >
            Буцах
          </button>
        </div>

        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Хэрэглэгчийн нэрээр хайх..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium outline-none focus:border-blue-500 transition-all shadow-sm"
          />
          {searching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>

        {error && (
          <div className="bg-white border border-red-200 text-red-500 text-xs font-bold px-4 py-3 rounded-lg mb-6 text-center">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-white border border-green-200 text-green-500 text-xs font-bold px-4 py-3 rounded-lg mb-6 text-center">
            ✓ Амжилттай хадгалагдлаа!
          </div>
        )}

        <div className="space-y-3 mb-8 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
          {candidates.length === 0 && search.length >= 2 && !searching ? (
            <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-200">
              <p className="text-gray-400 font-medium text-xs">Хэрэглэгч олдсонгүй</p>
            </div>
          ) : (
            candidates.map((u) => {
              const fullName = u.full_name || u.name || `${u.last_name || ""} ${u.first_name || ""}`.trim() || "Тодорхойгүй";
              const isSelected = !!selected[u.id];

              return (
                <div
                  key={u.id}
                  onClick={() => toggleSelect(u.id)}
                  className={`bg-white border rounded-lg px-5 py-4 flex justify-between items-center cursor-pointer hover:shadow-md transition-all ${
                    isSelected ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-200"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-blue-500 border-blue-500" : "bg-gray-50 border-gray-200"
                    }`}>
                      {isSelected && (
                        <svg width="10" height="8" viewBox="0 0 14 11" fill="none">
                          <path d="M1.5 5.5L5 9L12.5 1.5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <div>
                      <div className={`text-sm font-bold ${isSelected ? "text-blue-600" : "text-gray-800"}`}>
                        {fullName}
                      </div>
                      <div className="text-[11px] text-gray-400 font-medium mt-0.5">
                        {u.email || "Имэйл байхгүй"}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded ${
                      isSelected ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                    }`}>
                      {u.role_name || "Оюутан"}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <button
          disabled={loading || selectedCount === 0}
          onClick={handleSave}
          className={`w-full py-3.5 rounded-lg font-bold text-xs transition-all shadow-sm ${
            selectedCount > 0 && !loading
              ? "bg-blue-500 text-white hover:bg-blue-600 hover:shadow-md active:scale-[0.98]"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }`}
        >
          {loading
            ? "Уншиж байна..."
            : selectedCount > 0
            ? `${selectedCount} хэрэглэгч нэмэх`
            : "Хэрэглэгч сонгоно уу"}
        </button>
      </div>
    </div>
  );
}