import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiGet } from "../utils/api";

export default function CourseUserSearchPage() {
  const navigate = useNavigate();
  const { course_id: _course_id } = useParams();

  const [filters, setFilters] = useState({
    search: "",
    role: "Бүгд",
    group: "Бүгд",
    attendance: "Бүгд"
  });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {

    if (filters.search.trim().length < 2) return;

    setLoading(true);
    try {
      const data = await apiGet("/users");
      const items = data?.items || data?.data || (Array.isArray(data) ? data : []);
      const query = filters.search.trim().toLowerCase();
      const filtered = items.filter(u => {
        const fullName = [u.last_name, u.first_name, u.family_name]
          .filter(Boolean).join(" ").toLowerCase();
        const email = (u.email || "").toLowerCase();
        const username = (u.username || "").toLowerCase();
        return fullName.includes(query) || email.includes(query) || username.includes(query);
      });
      setResults(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const removeFilter = (key, defaultValue = "Бүгд") => {
    setFilters({ ...filters, [key]: defaultValue });
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans p-6 md:p-10">
      <div className="max-w-6xl mx-auto">

        {/* SEARCH & FILTER BOX (Бүтэн өргөнөөр нь) */}
        <div className="bg-white rounded-[40px] p-10 md:p-12 border-2 border-gray-100 shadow-sm mb-10">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-black text-gray-900 tracking-tight">Хэрэглэгч хайх & шүүх</h2>
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest mt-2">Системийн сан / Сургалтын хэрэглэгчид</p>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-xl text-[10px] font-black uppercase text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-all"
            >
              ← Буцах
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-8 bg-gray-50/50 rounded-[32px] border-2 border-gray-100">
            <div className="md:col-span-3">
              <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Нэр / И-мэйл</label>
              <input
                type="text"
                placeholder="..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full bg-white border-2 border-gray-100 rounded-2xl px-6 py-4.5 text-sm font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-gray-800"
              />
            </div>
            {/* Эрх (1 багана) */}
            <div>
              <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Эрх</label>
              <select
                value={filters.role}
                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                className="w-full bg-white border-2 border-gray-100 rounded-2xl px-6 py-4.5 text-sm font-bold outline-none cursor-pointer shadow-sm text-gray-800"
              >
                <option>Бүгд</option>
                <option>Оюутан</option>
                <option>Багш</option>
              </select>
            </div>
            {/* Бүлэг */}
            <div className="md:col-span-2">
              <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Бүлэг</label>
              <select
                value={filters.group}
                onChange={(e) => setFilters({ ...filters, group: e.target.value })}
                className="w-full bg-white border-2 border-gray-100 rounded-2xl px-6 py-4.5 text-sm font-bold outline-none cursor-pointer shadow-sm text-gray-800"
              >
                <option>Бүгд</option>
              </select>
            </div>
            {/* Ирц */}
            <div className="md:col-span-2">
              <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest mb-3 px-1">Ирц</label>
              <select
                value={filters.attendance}
                onChange={(e) => setFilters({ ...filters, attendance: e.target.value })}
                className="w-full bg-white border-2 border-gray-100 rounded-2xl px-6 py-4.5 text-sm font-bold outline-none cursor-pointer shadow-sm text-gray-800"
              >
                <option>Бүгд</option>
              </select>
            </div>

            {/* Bottom Actions */}
            <div className="md:col-span-4 flex items-center justify-between mt-6 pt-8 border-t border-gray-100/70">
              <div className="flex items-center gap-3">
                <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">Шүүлт:</span>
                {filters.role !== "Бүгд" && (
                  <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 border border-blue-100">
                    Эрх: {filters.role}
                    <button onClick={() => removeFilter("role")} className="hover:text-blue-800 font-black text-xs leading-none">×</button>
                  </div>
                )}
                {filters.search && (
                  <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 border border-blue-100">
                    "{filters.search}"
                    <button onClick={() => removeFilter("search", "")} className="hover:text-blue-800 font-black text-xs leading-none">×</button>
                  </div>
                )}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setFilters({ search: "", role: "Бүгд", group: "Бүгд", attendance: "Бүгд" })}
                  className="px-8 py-4.5 rounded-2xl text-[10px] font-black uppercase text-gray-400 hover:bg-gray-100 transition-all tracking-widest"
                >
                  Арилгах
                </button>
                {/* ХАЙХ ТОВЧИЙГ ЦЭНХЭР БОЛГОН ЗАССАН */}
                <button
                  onClick={handleSearch}
                  disabled={loading || filters.search.trim().length < 2}
                  className={`px-14 py-4.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${filters.search.trim().length >= 2
                    ? "bg-blue-500 text-white hover:bg-blue-600 shadow-xl shadow-blue-100 active:scale-95"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                >
                  {loading ? "..." : "Хайх"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RESULTS LIST (Доод талын үр дүн) */}
        <div className="space-y-4 max-w-5xl mx-auto">
          {loading ? (
            <div className="p-24 text-center text-[12px] font-black text-gray-300 uppercase tracking-[0.2em] animate-pulse">Уншиж байна...</div>
          ) : results.length > 0 ? (
            results.map(u => (
              <div key={u.id} className="bg-white rounded-[32px] p-6 border-2 border-white hover:border-gray-100 hover:shadow-lg shadow-sm transition-all flex items-center justify-between group">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-full bg-blue-50 border-2 border-blue-100/50 flex items-center justify-center font-black text-blue-500 text-xl shadow-inner">
                    {u.first_name?.[0] || u.last_name?.[0] || "U"}
                  </div>
                  <div>
                    <div className="font-black text-gray-900 text-base tracking-tight">{[u.last_name, u.first_name].filter(Boolean).join(" ")}</div>
                    <div className="text-[11px] text-gray-400 font-bold uppercase tracking-tight mt-1">{u.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-5 py-2 rounded-xl text-[10px] font-black uppercase border-2 bg-gray-50 text-gray-500 border-gray-100">
                    ID: {u.id}
                  </span>
                  <button className="opacity-0 group-hover:opacity-100 px-6 py-3.5 bg-blue-50 text-blue-500 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-blue-100 active:scale-95">
                    Сонгох
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="p-24 text-center border-4 border-dashed border-gray-100 rounded-[40px] bg-gray-50/20">
              <div className="text-gray-300 font-black uppercase text-[11px] tracking-[0.2em]">Үр дүн олдсонгүй / Хайлт хийнэ үү</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}