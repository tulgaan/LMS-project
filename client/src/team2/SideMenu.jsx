import { NavLink } from "react-router-dom";
import { canReview, roleLabel, sampleCourses } from "./api/team2Api";
import { useTeam2Auth } from "./components/Team2Auth";

const SideMenu = () => {
  const { role, user } = useTeam2Auth();
  const reviewer = canReview(role);
  const firstCourse = sampleCourses[0];
  const links = [
    { to: "/team2/dashboard", label: "Нүүр хуудас" },
    { to: `/team2/courses/${firstCourse.id}`, label: "Хичээлүүд" },
    reviewer
      ? { to: `/team2/courses/${firstCourse.id}/submissions`, label: "Даалгавар шалгах" }
      : { to: `/team2/courses/${firstCourse.id}/lessons/3/submissions`, label: "Миний даалгавар" },
    { to: "/team2/assignment3-endpoints"},
  ];

  return (
    <aside className="hidden w-72 shrink-0 md:block">
      <div className="sticky top-4 rounded-3xl bg-white p-4 shadow-sm">
        <div className="rounded-2xl bg-slate-900 p-4 text-white">
          <p className="text-xs uppercase tracking-wide text-slate-300">Нэвтэрсэн эрх</p>
          <p className="mt-1 text-lg font-bold">{user ? roleLabel(role) : "Зочин"}</p>
          <p className="mt-2 truncate text-xs text-slate-300">{user?.email || user?.username || ""}</p>
        </div>
        <nav className="mt-4 space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `block rounded-2xl px-4 py-3 text-sm font-semibold transition ${isActive ? "bg-blue-600 text-white" : "text-slate-700 hover:bg-slate-100"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default SideMenu;
