import { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";

// Role detection 
export function getUserRole(user) {
  if (!user) return "guest";
  const email = (user.email || "").toLowerCase();
  if (email === "admin@must.edu.mn")          return "admin";
  if (email === "schooladmin@must.edu.mn")    return "schooladmin";
  if (email === "schoolteacher@must.edu.mn")  return "schoolteacher";
  if (email === "schoolstudent@must.edu.mn")  return "schoolstudent";
  // username fallback
  const uname = (user.username || "").toLowerCase();
  if (uname.includes("admin"))   return "admin";
  if (uname.includes("teacher")) return "schoolteacher";
  if (uname.includes("student")) return "schoolstudent";
  return "user";
}

export function getRoleLabel(user) {
  const map = {
    admin:         "Системийн админ",
    schooladmin:   "Сургуулийн админ",
    schoolteacher: "Багш",
    schoolstudent: "Оюутан",
    user:          "Хэрэглэгч",
    guest:         "Зочин",
  };
  return map[getUserRole(user)] || "Хэрэглэгч";
}

// Permission  
// schoolteacher: бүгдийг засах эрхтэй
export function canEdit(user) {
  return ["admin", "schoolteacher"].includes(getUserRole(user));
}

// schooladmin: зөвхөн харах эрхтэй (edit/delete хориотой)
export function isAdmin(user) {
  return ["admin"].includes(getUserRole(user));
}

// Асуулт ажиллах (хариулах) эрх: зөвхөн оюутан
export function canAnswer(user) {
  return ["schoolstudent"].includes(getUserRole(user));
}

// Тохиргооны хуудас харах: зөвхөн teacher
export function canManageSettings(user) {
  return ["admin", "schoolteacher"].includes(getUserRole(user));
}

// Асуулт бүртгэх хуудас руу орох: зөвхөн teacher
export function canCreateQuestion(user) {
  return ["admin", "schoolteacher"].includes(getUserRole(user));
}

// Nav items 
// roles: тухайн nav item харагдах эрхийн жагсаалт (undefined = бүгд харна)
const ALL_NAV = [
  { to: "/team5",                 label: "Нүүр хуудас" },
  { to: "/team5/courses",         icon: "", label: "Хичээлүүд" },
  { to: "/team5/question-types",  icon: "", label: "Асуултын төрөл",  roles: ["admin","schoolteacher"] },
  { to: "/team5/question-levels", icon: "", label: "Асуултын түвшин", roles: ["admin","schoolteacher"] },
];

export default function Team5Layout({ children }) {
  const { user, logout } = useContext(UserContext);

  useEffect(() => {
    if (user?.email) {
      localStorage.setItem("user_email", user.email);
    } else {
      localStorage.removeItem("user_email");
    }
  }, [user]);
  const location         = useLocation();
  const navigate         = useNavigate();
  const role             = getUserRole(user);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const visibleNav = ALL_NAV.filter((n) => !n.roles || n.roles.includes(role));

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/*  Sidebar */}
      <aside
        className="w-56 min-h-screen flex flex-col shadow-lg shrink-0"
        style={{ background: "linear-gradient(180deg,#4B9EFF 0%,#3B82F6 100%)" }}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/20">
          <div className="text-white font-bold text-sm leading-tight">  Асуултын Сан</div>
          <div className="text-blue-100 text-xs mt-0.5">     5-р баг </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {visibleNav.map((item) => {
            const active =
              item.to === "/team5"
                ? location.pathname === "/team5" || location.pathname === "/team5/"
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${active ? "bg-gray-900 text-white" : "text-white hover:bg-white/20"}`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div className="px-4 py-4 border-t border-white/20">
          {user ? (
            <div>
              <div className="text-white text-xs font-semibold truncate">
                {user.username || user.email}
              </div>
              <div className="text-blue-200 text-xs">{getRoleLabel(user)}</div>
              <button
                onClick={handleLogout}
                className="mt-2 w-full text-xs bg-white/20 hover:bg-white/30 text-white rounded-lg px-3 py-1.5 transition-colors cursor-pointer"
              >
                Гарах
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="block text-center text-xs bg-white text-blue-600 rounded-lg px-3 py-1.5 font-semibold hover:bg-blue-50"
            >
              Нэвтрэх
            </Link>
          )}
        </div>
      </aside>

      {/*Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top bar */}
        <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between shrink-0">
          <div>
            <span className="text-sm font-semibold text-gray-700">Цахим шалгалтын систем</span>
            <span className="ml-2 text-xs text-gray-400">— Асуултын сан</span>
          </div>
          {user && (
            <span className="text-xs text-gray-500 hidden sm:inline">
              👤 {user.username || user.email} ·{" "}
              <span className="text-blue-600 font-medium">{getRoleLabel(user)}</span>
            </span>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
