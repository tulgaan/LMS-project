import { Link } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../contexts/UserContext";

const SideMenu = () => {
  const { user, logout } = useContext(UserContext);

  const username = user?.username || "";

  const role = username.includes("teacher")
    ? "teacher"
    : username.includes("admin")
    ? "admin"
    : "student";

  return (
    <ul className="w-[220px] min-h-screen bg-blue-600 text-white rounded-r-[28px] px-4 py-6 space-y-2 shadow-lg">
     

      {role === "teacher" && (
        <>
          <li>
            <Link
              to="/team1/courses"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Нүүр
            </Link>
          </li>

          <li>
            <Link
              to="/team1/courses/301/lecture"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Хичээлүүд
            </Link>
          </li>

          <li>
            <Link
              to="/team1/students"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Оюутанууд
            </Link>
          </li>

          <li>
            <button
              onClick={logout}
              className="block w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Гарах
            </button>
          </li>
        </>
      )}

      {role === "admin" && (
        <>
          <li>
            <Link
              to="/team1/"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Эхлэл
            </Link>
          </li>

          <li>
            <Link
              to="/team1/example"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Жишээ
            </Link>
          </li>

          <li>
            <Link
              to="/team1/schools"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Сургуулийн админ нүүр
            </Link>
          </li>

          <li>
            <Link
              to="/team1/courses"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Хичээлийн жагсаалт
            </Link>
          </li>

          <li>
            <Link
              to="/team1/courses/create"
              className="block px-4 py-3 rounded-xl hover:bg-white/10 transition"
            >
              Шинэ хичээл үүсгэх
            </Link>
          </li>
        </>
      )}
    </ul>
  );
};

export default SideMenu;