import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  FiGrid,
  FiUser,
  FiLock,
  FiUsers,
  FiUserPlus,
  FiShield,
  FiBookOpen,
  FiBarChart2,
  FiLayers,
  FiPieChart,
  FiLogOut,
  FiRefreshCw,
} from "react-icons/fi";
import { FaSchool } from "react-icons/fa";
import { useAuth } from "./utils/AuthContext";
import { apiGet, getImageUrl } from "./utils/api";
import { ROLES } from "./utils/constants";

// Map the (school, role) pair to a display label. Mirrors the helper used
// in Profile/Dashboard so the sidebar stays in sync.
function roleLabelFor(school, role) {
  if (!role) return "Хэрэглэгч";
  if (school?.id === 0 && role === ROLES.ADMIN) return "Системийн админ";
  if (role === ROLES.ADMIN) return "Сургуулийн админ";
  if (role === ROLES.TEACHER) return "Сургуулийн багш";
  if (role === ROLES.STUDENT) return "Сургуулийн оюутан";
  return "Хэрэглэгч";
}

export default function SideMenu() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, school, role, logout } = useAuth();

  const [firstCourseId, setFirstCourseId] = useState(null);
  const [fetchingCourse, setFetchingCourse] = useState(true);

  const isSystemAdmin = school?.id === 0 && role === ROLES.ADMIN;
  const isSchoolAdmin = school?.id !== 0 && role === ROLES.ADMIN;
  const isTeacher = role === ROLES.TEACHER;
  const isStudent = role === ROLES.STUDENT;
  const isAdmin = isSystemAdmin || isSchoolAdmin;
  const isStaff = isAdmin || isTeacher;

  const roleName = roleLabelFor(school, role);

  useEffect(() => {
    let cancelled = false;
    async function loadFirstCourse() {
      if (!isStaff) {
        setFetchingCourse(false);
        return;
      }
      setFetchingCourse(true);
      try {
        let courses = [];
        if (school?.id != null) {
          const data = await apiGet(`/schools/${school.id}/courses`);
          courses = data?.items || [];
        }
        if (!courses.length) {
          const data = await apiGet(`/courses`);
          courses = data?.items || [];
        }
        if (!cancelled) setFirstCourseId(courses[0]?.id ?? null);
      } catch {
        if (!cancelled) setFirstCourseId(null);
      } finally {
        if (!cancelled) setFetchingCourse(false);
      }
    }
    loadFirstCourse();
    return () => {
      cancelled = true;
    };
  }, [isStaff, school?.id]);

  // Rebuild the image URL whenever `user.picture` changes so the sidebar
  // avatar updates live after the profile page saves a new picture.
  const profileImageUrl = user?.picture
    ? getImageUrl(user.picture, { bust: true })
    : null;

  async function handleLogout() {
    try {
      await logout();
    } catch {
      /* ignore */
    }
    navigate("/team4/login");
  }

  const schoolName = school?.name || "Сургууль";
  const initials = user
    ? `${user.last_name?.[0] || ""}${user.first_name?.[0] || ""}`
    : "Х";

  const getStaffMenuItems = () => {
    if (fetchingCourse) {
      return [{ label: "Уншиж байна...", path: "#", show: true, disabled: true, icon: FiRefreshCw }];
    }
    if (!firstCourseId) {
      return [{ label: "Курс олдсонгүй", path: "#", show: true, disabled: true, icon: FiBookOpen }];
    }
    return [
      { label: "Хичээлийн хэрэглэгчид", path: `/team4/courses/${firstCourseId}/users`, show: true, icon: FiBookOpen },
      { label: "Хичээлийн статистик", path: `/team4/courses/${firstCourseId}/CourseUserReport`, show: true, icon: FiBarChart2 },
      { label: "Бүлгүүд", path: `/team4/courses/${firstCourseId}/groups`, show: true, icon: FiLayers },
      { label: "Бүлгийн статистик", path: `/team4/courses/${firstCourseId}/report`, show: true, icon: FiPieChart },
    ];
  };

  const menuGroups = [
    {
      title: null,
      items: [{ label: "Хяналтын самбар", path: "/team4/dashboard", show: true, icon: FiGrid }],
    },
    {
      title: "Хэрэглэгч",
      items: [
        { label: "Миний профайл", path: "/team4/profile", show: true, icon: FiUser },
        { label: "Нууц үг солих", path: "/team4/profile/change-password", show: true, icon: FiLock },
      ],
    },
  ];

  if (isAdmin) {
    menuGroups.push({
      title: "Хэрэглэгчийн удирдлага",
      items: [
        { label: "Хэрэглэгчийн жагсаалт", path: "/team4/users", show: true, icon: FiUsers },
        { label: "Шинэ хэрэглэгч бүртгэх", path: "/team4/users/create", show: true, icon: FiUserPlus },
      ],
    });
  }

  if (isSystemAdmin) {
    const adminGroup = menuGroups.find((g) => g.title === "Хэрэглэгчийн удирдлага");
    if (adminGroup) {
      adminGroup.items.push({
        label: "Хэрэглэгчийн эрх",
        path: "/team4/roles",
        show: true,
        icon: FiShield,
      });
    }
  }

  if (isStaff) {
    menuGroups.push({
      title: "Хичээлийн удирдлага",
      items: getStaffMenuItems(),
    });
  }

  return (
    <div className="w-56 h-full bg-white border-r border-gray-100 flex flex-col flex-shrink-0 overflow-hidden">
      {/* School identity — always truncated to stay inside w-56 */}
      <div className="px-4 py-5 border-b border-gray-100 min-w-0">
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900 min-w-0">
          <FaSchool className="shrink-0 text-blue-500" />
          <span className="truncate">Цахим сургалтын систем</span>
        </div>
        <div className="text-xs text-gray-400 mt-0.5 truncate">{schoolName}</div>
      </div>

      {user && (
        <div className="px-3 py-3 border-b border-gray-100 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="profile"
                className="w-8 h-8 rounded-full object-cover shrink-0"
                onError={(e) => {
                  e.target.style.display = "none";
                  if (e.target.nextSibling) e.target.nextSibling.style.display = "flex";
                }}
              />
            ) : null}
            <div
              className={`w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 text-xs font-medium shrink-0 ${
                profileImageUrl ? "hidden" : ""
              }`}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-gray-900 truncate">
                {user.last_name} {user.first_name}
              </div>
              <div
                className={`text-[10px] mt-0.5 px-1.5 py-0.5 rounded inline-block truncate max-w-full ${
                  isSystemAdmin
                    ? "bg-red-50 text-red-700"
                    : isSchoolAdmin
                    ? "bg-amber-50 text-amber-700"
                    : isTeacher
                    ? "bg-amber-50 text-amber-700"
                    : isStudent
                    ? "bg-blue-50 text-blue-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {roleName}
              </div>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 min-h-0 px-2 py-3 overflow-y-auto overflow-x-hidden">
        {menuGroups.map((group, gi) => {
          const visibleItems = group.items.filter((i) => i.show);
          if (visibleItems.length === 0) return null;
          return (
            <div key={gi} className="mb-4">
              {group.title && (
                <div className="text-[10px] text-gray-400 font-medium px-2 mb-1 uppercase tracking-wide truncate">
                  {group.title}
                </div>
              )}
              <div className="flex flex-col gap-0.5">
                {visibleItems.map((item) => {
                  const active = pathname === item.path;
                  const Icon = item.icon;
                  if (item.disabled) {
                    return (
                      <div
                        key={item.label}
                        className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-gray-300 cursor-not-allowed min-w-0"
                      >
                        {Icon && <Icon className="shrink-0" size={14} />}
                        <span className="truncate">{item.label}</span>
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors min-w-0 ${
                        active
                          ? "bg-blue-50 text-blue-700 font-medium"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      {Icon && (
                        <Icon
                          className={`shrink-0 ${active ? "text-blue-600" : "text-gray-400"}`}
                          size={14}
                        />
                      )}
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="px-2 py-3 border-t border-gray-100">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-colors min-w-0"
        >
          <FiLogOut className="shrink-0" size={14} />
          <span className="truncate">Системээс гарах</span>
        </button>
      </div>
    </div>
  );
}
