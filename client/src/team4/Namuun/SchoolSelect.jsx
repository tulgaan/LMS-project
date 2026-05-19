import React, { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";
import { apiGet, parseField } from "../utils/api";
import { ROLES } from "../utils/constants";

const ROLE_STYLES = {
  [ROLES.ADMIN]: "bg-purple-50 text-purple-700",
  [ROLES.TEACHER]: "bg-amber-50 text-amber-700",
  [ROLES.STUDENT]: "bg-blue-50 text-blue-700",
};

const SchoolSelect = () => {
  const navigate = useNavigate();
  const { user, selectSchool, logout } = useAuth();

  const [schools, setSchools] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSystemAdmin, setIsSystemAdmin] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;
    (async () => {
      try {
        const data = await apiGet(`/users/${user.id}/schools`);
        const userSchools = data?.items ?? [];


        const hasSystemAdmin = userSchools.some((s) => {
          const r = parseField(s, "role");
          return s.id === 0 && r?.id === ROLES.ADMIN;
        });

        if (hasSystemAdmin) {
          if (!cancelled) setIsSystemAdmin(true);
          try {
            const allData = await apiGet("/schools?limit=10000");
            const allSchools = allData?.items ?? [];
            const systemSchool = userSchools.find((s) => s.id === 0);
            const otherSchools = allSchools.filter((s) => s.id !== 0);
            if (!cancelled) {
              setSchools(
                systemSchool ? [systemSchool, ...otherSchools] : otherSchools
              );
            }
          } catch {
            if (!cancelled) setSchools(userSchools);
          }
        } else if (!cancelled) {
          setSchools(userSchools);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Сургуулийн мэдээлэл авахад алдаа гарлаа");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [user?.id]);


  if (!user) return <Navigate to="/team4/login" replace />;

  const filteredSchools = schools.filter((school) =>
    (school.name ?? "").toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleContinue = () => {
    if (selectedId == null) {
      alert("Та үргэлжлүүлэхийн тулд сургуулиа сонгоно уу.");
      return;
    }
    const schoolObj = schools.find((s) => s.id === selectedId);
    if (!schoolObj) return;

    const roleObj = parseField(schoolObj, "role");

    if (!roleObj && isSystemAdmin) {
      const withAdminRole = {
        ...schoolObj,
        "{}role": JSON.stringify({ id: ROLES.ADMIN, name: "Админ" }),
      };
      selectSchool(withAdminRole);
    } else {
      selectSchool(schoolObj);
    }

    navigate("/team4/dashboard");
  };

  const handleLogout = async () => {
    await logout();
    navigate("/team4/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-4 font-sans -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[500px] p-10">
        <div className="flex flex-col items-center mb-8">
          <h1 className="text-xl font-bold text-gray-900">
            Сургуулиа сонгоно уу
          </h1>
          {user?.email && (
            <p className="text-xs text-gray-400 mt-1">{user.email}</p>
          )}
          {isSystemAdmin && (
            <span className="mt-2 inline-block rounded-full bg-red-50 text-red-700 px-2 py-0.5 text-xs font-medium">
              Системийн админ
            </span>
          )}
        </div>

        {error && (
          <div className="bg-[#fef2f2] border border-[#fee2e2] text-[#b91c1c] text-sm py-3 px-4 rounded-2xl text-center mb-4">
            {error}
          </div>
        )}

        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Сургууль хайх..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-gray-700"
          />
        </div>

        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 mb-8 custom-scrollbar">
          {filteredSchools.map((school) => {
            const roleObj = parseField(school, "role");
            const roleLabel =
              roleObj?.name ?? (isSystemAdmin ? "Админ" : null);
            const roleStyle =
              ROLE_STYLES[roleObj?.id ?? (isSystemAdmin ? ROLES.ADMIN : null)] ??
              "bg-gray-100 text-gray-600";
            const isSelected = selectedId === school.id;

            return (
              <div
                key={school.id}
                onClick={() => setSelectedId(school.id)}
                className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border-2 ${isSelected
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-100 bg-white hover:border-gray-200"
                  }`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={school.picture ? school.picture : "https://cdn-icons-png.flaticon.com/512/167/167707.png"}
                      alt={school.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://cdn-icons-png.flaticon.com/512/167/167707.png";
                      }}
                    />
                  </div>
                  <div>
                    <h3
                      className={`font-semibold text-[15px] ${isSelected ? "text-blue-700" : "text-gray-800"}`}
                    >
                      {school.name ?? `Сургууль #${school.id}`}
                    </h3>
                    {roleLabel && (
                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${roleStyle}`}
                      >
                        {roleLabel}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected
                    ? "border-blue-500 bg-blue-500"
                    : "border-gray-200"
                    }`}
                >
                  {isSelected && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-white"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </div>
            );
          })}
          {!error && filteredSchools.length === 0 && (
            <p className="text-center text-gray-400 py-4">
              Сургууль олдсонгүй.
            </p>
          )}
        </div>

        <button
          onClick={handleContinue}
          disabled={schools.length === 0}
          className="w-full py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl font-bold hover:bg-gray-50 active:scale-[0.98] transition-all shadow-sm disabled:opacity-60 disabled:pointer-events-none"
        >
          Үргэлжлүүлэх
        </button>

        <div className="mt-4 text-center">
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-red-600 transition-colors"
          >
            Гарах
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchoolSelect;
