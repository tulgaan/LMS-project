import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiRefreshCw,
  FiUser,
  FiLock,
  FiUsers,
  FiUserPlus,
  FiLayers,
  FiPieChart,
  FiBookOpen,
  FiAward,
} from "react-icons/fi";
import { useAuth } from "../utils/AuthContext";
import { apiGet, parseField } from "../utils/api";
import { ROLES } from "../utils/constants";

const BASE_URL = "https://todu.mn/bs/lms/v1";

function getImageUrl(picturePath) {
  if (!picturePath) return null;
  if (picturePath.startsWith("http://") || picturePath.startsWith("https://")) return picturePath;
  if (picturePath.startsWith("/")) return `${BASE_URL}${picturePath}`;
  return `${BASE_URL}/${picturePath}`;
}

function roleLabelFor(school, role) {
  if (school?.id === 0 && role === ROLES.ADMIN) return "Системийн админ";
  if (role === ROLES.ADMIN) return "Сургуулийн админ";
  if (role === ROLES.TEACHER) return "Сургуулийн багш";
  if (role === ROLES.STUDENT) return "Сургуулийн оюутан";
  return "Хэрэглэгч";
}


function membershipRoleId(membership) {
  const parsed = parseField(membership, "role");
  return parsed?.id ?? null;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, school, role, isAdmin, isTeacher, isStudent } = useAuth();

  const [imageKey] = useState(Date.now());
  const [stats, setStats] = useState({
    totalUsers: null,
    admins: null,
    teachers: null,
    students: null,
    courses: null,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  const roleName = roleLabelFor(school, role);
  const isSystemAdmin = school?.id === 0 && role === ROLES.ADMIN;
  const isSchoolAdmin = role === ROLES.ADMIN && !isSystemAdmin;
  const isStaff = isAdmin || isTeacher;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!school?.id && school?.id !== 0) {
        setLoadingStats(false);
        return;
      }
      setLoadingStats(true);
      try {
        const [usersRes, coursesRes] = await Promise.all([
          apiGet(`/schools/${school.id}/users?limit=10000`).catch(() => ({ items: [] })),
          apiGet(`/schools/${school.id}/courses?limit=10000`).catch(() => ({ items: [] })),
        ]);
        if (cancelled) return;

        const userItems = usersRes?.items || usersRes?.data || [];
        const courseItems = coursesRes?.items || coursesRes?.data || [];

        let admins = 0;
        let teachers = 0;
        let students = 0;
        for (const u of userItems) {
          const rid = membershipRoleId(u);
          if (rid === ROLES.ADMIN) admins++;
          else if (rid === ROLES.TEACHER) teachers++;
          else if (rid === ROLES.STUDENT) students++;
        }

        setStats({
          totalUsers: userItems.length,
          admins,
          teachers,
          students,
          courses: courseItems.length,
        });
      } catch {
        if (!cancelled) {
          setStats({
            totalUsers: 0,
            admins: 0,
            teachers: 0,
            students: 0,
            courses: 0,
          });
        }
      } finally {
        if (!cancelled) setLoadingStats(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [school?.id]);

  const getProfileImageUrl = () => {
    if (!user?.picture) return null;
    return `${getImageUrl(user.picture)}?t=${imageKey}`;
  };

  const schoolName = school?.name || "Сургууль сонгогдоогүй";
  const initials = user
    ? `${user.last_name?.[0] || ""}${user.first_name?.[0] || ""}`
    : "Х";
  const profileImageUrl = getProfileImageUrl();

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Өглөөний мэнд";
    if (h < 18) return "Өдрийн мэнд";
    return "Оройн мэнд";
  };

  const quickActions = [
    { label: "Профайл засах", path: "/team4/profile", show: true, icon: FiUser },
    { label: "Нууц үг солих", path: "/team4/profile/change-password", show: true, icon: FiLock },
    { label: "Хэрэглэгчид", path: "/team4/users", show: isAdmin, icon: FiUsers },
    { label: "Шинэ хэрэглэгч", path: "/team4/users/create", show: isAdmin, icon: FiUserPlus },
  ].filter((a) => a.show);

  const fmt = (v) => (loadingStats || v == null ? "…" : String(v));

  const statsCards = [
    {
      label: "Нийт хэрэглэгч",
      value: fmt(stats.totalUsers),
      show: isAdmin,
      icon: FiUsers,
      color: "text-blue-500",
    },
    {
      label: "Админ",
      value: fmt(stats.admins),
      show: isAdmin,
      icon: FiAward,
      color: "text-red-500",
    },
    {
      label: "Багш",
      value: fmt(stats.teachers),
      show: isStaff,
      icon: FiUser,
      color: "text-amber-500",
    },
    {
      label: "Оюутан",
      value: fmt(stats.students),
      show: isStaff,
      icon: FiUsers,
      color: "text-indigo-500",
    },
    {
      label: "Нийт хичээл",
      value: fmt(stats.courses),
      show: true,
      icon: FiBookOpen,
      color: "text-purple-500",
    },
  ].filter((c) => c.show);

  const handleSwitchSchool = () => {
    navigate("/team4/schools/current");
  };

  return (
    <div className="w-full min-w-0 p-4 md:p-6 bg-gray-50 overflow-x-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 min-w-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">
            {schoolName}
          </h1>
          {user?.schools?.length > 1 && (
            <button
              onClick={handleSwitchSchool}
              className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 font-medium mt-1 cursor-pointer transition-colors"
            >
              <FiRefreshCw size={12} /> Сургууль солих
            </button>
          )}
        </div>
        <div className="flex items-center gap-3 bg-white p-2 pr-4 rounded-full border border-gray-100 shadow-sm">
          {profileImageUrl ? (
            <img
              key={imageKey}
              src={profileImageUrl}
              alt="profile"
              className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
              onError={(e) => {
                e.target.style.display = "none";
                if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
              }}
            />
          ) : null}
          <div
            className={`w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-bold ${profileImageUrl ? "hidden" : ""
              }`}
          >
            {initials}
          </div>
          <div className="flex flex-col">
            <h2 className="text-sm font-bold text-gray-800 leading-none">
              {greeting()}, <span className="text-blue-600">{user?.first_name}</span>
            </h2>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${isSystemAdmin
                    ? "bg-red-50 text-red-700"
                    : isSchoolAdmin
                      ? "bg-amber-50 text-amber-700"
                      : isTeacher
                        ? "bg-green-50 text-green-700"
                        : isStudent
                          ? "bg-blue-50 text-blue-700"
                          : "bg-gray-100 text-gray-500"
                  }`}
              >
                {roleName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {statsCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {statsCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-gray-200 p-4 min-w-0"
              >
                <div className="flex items-center justify-between gap-2 min-w-0">
                  <p className="text-xs text-gray-400 truncate">{card.label}</p>
                  {Icon && <Icon className={`${card.color} shrink-0`} size={18} />}
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-1 truncate">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">
          Түргэн үйлдэл
        </h2>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                {Icon && <Icon size={14} className="text-gray-500" />}
                <span className="truncate">{a.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isSystemAdmin && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
          <p className="text-sm text-blue-800">
            Та системийн админ эрхтэй байна. Бүх функцэд хандах боломжтой.
          </p>
        </div>
      )}

      {isSchoolAdmin && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mt-4">
          <p className="text-sm text-amber-800">
            Та сургуулийн админ эрхтэй байна. Хэрэглэгчид болон хичээлийн бүртгэл хөтлөх боломжтой.
          </p>
        </div>
      )}

      {isTeacher && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mt-4">
          <p className="text-sm text-green-800">
            Та багш эрхтэй байна. Хичээлийн хэрэглэгчид, бүлгүүдийг удирдах боломжтой.
          </p>
        </div>
      )}

      {isStudent && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mt-4">
          <p className="text-sm text-purple-800">
            Та оюутан эрхтэй байна. Хичээлдээ хамрагдах боломжтой.
          </p>
        </div>
      )}
    </div>
  );
}
