import { Navigate } from "react-router-dom";
import { useTeam2Auth } from "./Team2Auth";

const ProtectedRoute = ({ children, allow = [] }) => {
  const { user, role, loading } = useTeam2Auth();

  if (loading) {
    return <div className="w-full rounded-3xl bg-white p-8 shadow-sm">Хэрэглэгчийн эрх шалгаж байна...</div>;
  }

  if (!user) return <Navigate to="/team2/login" replace />;

  if (allow.length > 0 && !allow.includes(role)) {
    return (
      <div className="w-full rounded-3xl border border-amber-200 bg-amber-50 p-8 text-amber-900">
        <h2 className="text-2xl font-bold">Энэ хуудсанд хандах эрхгүй байна</h2>
        <p className="mt-2">Энэ үйлдлийг хийхийн тулд тохирох эрхээр нэвтрэх шаардлагатай.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
