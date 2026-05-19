import { useContext } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";
import { canEdit, isAdmin, getRoleLabel } from "../components/Team5Layout.jsx";
import { Card } from "../components/ui/index.jsx";
import { useApi } from "../hooks/useApi.js";
import { coursesApi, questionsApi, questionTypesApi, questionLevelsApi } from "../api/endpoints.js";

function StatBox({ icon, label, value, color = "blue" }) {
  const colors = {
    blue:   "bg-blue-50 border-blue-100 text-blue-700",
    green:  "bg-green-50 border-green-100 text-green-700",
    purple: "bg-purple-50 border-purple-100 text-purple-700",
    yellow: "bg-yellow-50 border-yellow-100 text-yellow-700",
  };
  return (
    <div className={`rounded-2xl border p-5 ${colors[color]}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold">{value ?? "—"}</div>
      <div className="text-sm font-medium mt-0.5 opacity-80">{label}</div>
    </div>
  );
}

export default function Team5Index() {
  const { user } = useContext(UserContext);
  const { data: courses } = useApi(coursesApi.list);
  const { data: types   } = useApi(questionTypesApi.list);
  const { data: levels  } = useApi(questionLevelsApi.list);

  const editor  = canEdit(user);
  const admin   = isAdmin(user);

  return (
    <div>
      {/* Hero */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#e8e0ff 0%,#d4c5ff 100%)" }}>
        <div className="text-indigo-700 font-bold text-xl mb-1">
          Асуултын санд тавтай морил!
        </div>
        <div className="text-indigo-600 text-sm max-w-md">
          {user
            ? `Сайн байна уу, ${user.username || user.email}! Та "${getRoleLabel(user)}" эрхтэйгээр нэвтэрсэн байна.`
            : "Системийг бүрэн ашиглахын тулд нэвтэрнэ үү."}
        </div>
        {!user && (
          <Link to="/login"
            className="mt-3 inline-block bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700">
            Нэвтрэх →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatBox icon="" label="Хичээл"         value={courses?.length}  color="blue"   />
        <StatBox icon="" label="Асуултын төрөл" value={types?.length}    color="green"  />
        <StatBox icon="" label="Түвшин"          value={levels?.length}   color="purple" />
        <StatBox icon="" label="Миний эрх"       value={getRoleLabel(user)} color="yellow" />
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="font-bold text-gray-700 mb-3">Хичээлүүд</div>
          <p className="text-sm text-gray-500 mb-4">Хичээл сонгоод асуултын жагсаалтыг харна уу.</p>
          <Link to="/team5/courses"
            className="text-sm text-blue-600 font-medium hover:underline">
            Хичээлүүд харах →
          </Link>
        </Card>

        {editor && (
          <Card>
            <div className="font-bold text-gray-700 mb-3">Асуултын төрөл</div>
            <p className="text-sm text-gray-500 mb-4">Асуултын төрлүүдийг удирдана.</p>
            <Link to="/team5/question-types"
              className="text-sm text-blue-600 font-medium hover:underline">
              Удирдах →
            </Link>
          </Card>
        )}

        {editor && (
          <Card>
            <div className="font-bold text-gray-700 mb-3">Асуултын түвшин</div>
            <p className="text-sm text-gray-500 mb-4">Хүндрэлийн түвшингүүдийг удирдана.</p>
            <Link to="/team5/question-levels"
              className="text-sm text-blue-600 font-medium hover:underline">
              Удирдах →
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}
