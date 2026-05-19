import { useState, useEffect } from "react";
import { useAuth } from "../utils/AuthContext";
import { apiPut } from "../utils/api";

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div
      style={{ position: "fixed", top: 16, right: 16, zIndex: 9999 }}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm shadow-sm ${
        type === "success"
          ? "bg-green-800 text-green-100"
          : "bg-red-800 text-red-100"
      }`}
    >
      <span>{type === "success" ? "✓" : "✕"}</span>
      {message}
    </div>
  );
}

export default function ChangePassword() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  function validate() {
    const e = {};

    if (!form.current_password) {
      e.current_password = "Одоогийн нууц үг оруулна уу";
    }

    if (!form.new_password) {
      e.new_password = "Шинэ нууц үг оруулна уу";
    } else if (form.new_password.length < 3) {
      e.new_password = "Хамгийн багадаа 3 тэмдэгт байх ёстой";
    }

    if (form.new_password !== form.confirm_password) {
      e.confirm_password = "Нууц үг таарахгүй байна";
    }

    if (
      form.current_password &&
      form.new_password &&
      form.current_password === form.new_password
    ) {
      e.new_password = "Шинэ нууц үг нь одоогийн нууц үгтэй адилгүй байх ёстой";
    }

    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});

    if (!user?.id) {
      setToast({ message: "Нэвтрэх шаардлагатай", type: "error" });
      return;
    }

    setSaving(true);
    try {
      await apiPut("/users/me/password", {
        current_user: user.id,
        password: form.current_password,
        new_password: form.new_password,
      });
      setToast({ message: "Нууц үг амжилттай солигдлоо", type: "success" });
      setForm({ current_password: "", new_password: "", confirm_password: "" });
    } catch (err) {
      let errorMessage = err.message;
      const lower = (err.message || "").toLowerCase();
      if (lower.includes("password") || lower.includes("invalid")) {
        errorMessage = "Одоогийн нууц үг буруу байна";
      } else if (lower.includes("current_user")) {
        errorMessage = "Хэрэглэгчийн мэдээлэл олдсонгүй";
      }
      setToast({ message: errorMessage, type: "error" });
    } finally {
      setSaving(false);
    }
  }

  const checks = [
    { label: "3-аас дээш тэмдэгт", ok: form.new_password.length >= 3 },
  ];

  return (
    <div className="flex-1 p-6 bg-gray-50 min-h-screen">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <h1 className="text-base font-medium text-gray-900 mb-1">
        Нууц үг солих
      </h1>
      <p className="text-xs text-gray-400 mb-5">
        Нүүр / Профайл / Нууц үг солих
      </p>

      <div className="bg-white border border-gray-200 rounded-xl p-6 max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Одоогийн нууц үг
            </label>
            <input
              type="password"
              value={form.current_password}
              onChange={(e) =>
                setForm((f) => ({ ...f, current_password: e.target.value }))
              }
              className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-gray-900 focus:outline-none ${
                errors.current_password
                  ? "border-red-400"
                  : "border-gray-200 focus:border-blue-400"
              }`}
            />
            {errors.current_password && (
              <p className="text-xs text-red-500 mt-1">{errors.current_password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Шинэ нууц үг
            </label>
            <input
              type="password"
              value={form.new_password}
              onChange={(e) =>
                setForm((f) => ({ ...f, new_password: e.target.value }))
              }
              className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-gray-900 focus:outline-none ${
                errors.new_password
                  ? "border-red-400"
                  : "border-gray-200 focus:border-blue-400"
              }`}
            />
            {errors.new_password && (
              <p className="text-xs text-red-500 mt-1">{errors.new_password}</p>
            )}
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Нууц үг давтах
            </label>
            <input
              type="password"
              value={form.confirm_password}
              onChange={(e) =>
                setForm((f) => ({ ...f, confirm_password: e.target.value }))
              }
              className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-gray-900 focus:outline-none ${
                errors.confirm_password
                  ? "border-red-400"
                  : "border-gray-200 focus:border-blue-400"
              }`}
            />
            {errors.confirm_password && (
              <p className="text-xs text-red-500 mt-1">{errors.confirm_password}</p>
            )}
          </div>

          {form.new_password.length > 0 && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-2">Нууц үгийн шаардлага:</p>
              <div className="flex flex-col gap-1">
                {checks.map((c) => (
                  <span
                    key={c.label}
                    className={`text-xs ${c.ok ? "text-green-700" : "text-gray-400"}`}
                  >
                    {c.ok ? "✓" : "○"} {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={() =>
                setForm({
                  current_password: "",
                  new_password: "",
                  confirm_password: "",
                })
              }
              className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
              disabled={saving}
            >
              Цуцлах
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm hover:bg-blue-600 disabled:opacity-50"
            >
              {saving ? "Хадгалж байна..." : "Хадгалах"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
