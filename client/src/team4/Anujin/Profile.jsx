import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";
import { apiGet, apiPut, apiDelete, getImageUrl, withCurrentUser } from "../utils/api";

function roleLabelFor(school, role) {
  if (school?.id === 0 && role === 10) return "Системийн админ";
  if (role === 10) return "Сургуулийн админ";
  if (role === 20) return "Сургуулийн багш";
  if (role === 30) return "Сургуулийн оюутан";
  return "Хэрэглэгч";
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div
      style={{ position: "fixed", top: 16, right: 16, zIndex: 9999 }}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm shadow-sm ${type === "success"
          ? "bg-green-800 text-green-100"
          : "bg-red-800 text-red-100"
        }`}
    >
      <span>{type === "success" ? "✓" : "✕"}</span>
      {message}
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, school, role, refreshUser, logout } = useAuth();

  const [imageKey, setImageKey] = useState(Date.now());
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    family_name: "",
    email: "",
    phone: "",
    username: "",
    facebook_id: "",
    picture: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [urlError, setUrlError] = useState("");

  const roleName = roleLabelFor(school, role);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await apiGet("/users/me");
        if (cancelled) return;
        setForm({
          first_name: data.first_name ?? "",
          last_name: data.last_name ?? "",
          family_name: data.family_name ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          username: data.username ?? "",
          facebook_id: data.facebook_id ?? "",
          picture: data.picture ?? "",
        });
      } catch (err) {
        if (!cancelled) {
          setToast({
            message: err.message || "Мэдээлэл татахад алдаа гарлаа",
            type: "error",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);


  async function putProfile(extra = {}) {
    const payload = withCurrentUser({
      first_name: form.first_name ?? "",
      last_name: form.last_name ?? "",
      family_name: form.family_name ?? "",
      phone: form.phone ?? "",
      picture: form.picture ?? "",
      ...extra,
    });
    await apiPut("/users/me", payload);
    await refreshUser();
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!user?.id) return;
    setSaving(true);
    try {
      await putProfile();
      setToast({ message: "Амжилттай хадгалагдлаа", type: "success" });
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!user?.id) return;
    setDeleting(true);
    try {
      await apiDelete("/users/me", { current_user: user.id });
      await logout();
      navigate("/team4/login", { replace: true });
    } catch (err) {
      setToast({ message: err.message, type: "error" });
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  }

  async function handleAvatarSave() {
    if (!user?.id) return;
    const url = avatarUrl.trim();
    if (!url) {
      setUrlError("Зурагны URL оруулна уу");
      return;
    }
    try {
      new URL(url);
    } catch {
      setUrlError("Хүчинтэй URL оруулна уу");
      return;
    }
    setUrlError("");
    setSaving(true);
    try {

      await putProfile({ picture: url });
      setForm((f) => ({ ...f, picture: url }));
      setImageKey(Date.now());
      setToast({ message: "Зураг амжилттай солигдлоо", type: "success" });
      setShowModal(false);
      setAvatarUrl("");
    } catch (err) {
      setToast({ message: err.message, type: "error" });
    } finally {
      setSaving(false);
    }
  }

  const getProfileImageUrl = () => {
    if (!user?.picture) return null;


    const base = getImageUrl(user.picture);
    if (!base) return null;
    return `${base}${base.includes("?") ? "&" : "?"}t=${imageKey}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-2">
          <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-xs">Уншиж байна...</p>
        </div>
      </div>
    );
  }

  const initials = `${user?.last_name?.[0] || ""}${user?.first_name?.[0] || ""}`;

  const roleColors = {
    "Системийн админ": "bg-red-50 text-red-800",
    "Сургуулийн админ": "bg-amber-50 text-amber-800",
    "Сургуулийн багш": "bg-amber-50 text-amber-800",
    "Сургуулийн оюутан": "bg-blue-50 text-blue-800",
  };
  const roleColor = roleColors[roleName] || "bg-green-50 text-green-800";

  const profileImageUrl = getProfileImageUrl();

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
        Өөрийн мэдээлэл
      </h1>
      <p className="text-xs text-gray-400 mb-5">Нүүр / Профайл</p>

      <div className="bg-white border border-gray-200 rounded-xl p-6 max-w-2xl">
        <div className="flex items-center gap-5 mb-6 pb-5 border-b border-gray-100">
          {profileImageUrl ? (
            <img
              key={imageKey}
              src={profileImageUrl}
              alt="avatar"
              className="w-16 h-16 rounded-full object-cover flex-shrink-0"
              onError={(e) => {
                e.target.style.display = "none";
                if (e.target.nextSibling) {
                  e.target.nextSibling.style.display = "flex";
                }
              }}
            />
          ) : null}
          <div
            className={`w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 text-xl font-medium flex-shrink-0 ${profileImageUrl ? "hidden" : ""
              }`}
          >
            {initials || "?"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.last_name} {user?.first_name}
            </p>
            <p className="text-xs text-gray-400 mt-0.5 mb-2 truncate">
              {user?.email}
            </p>
            <span className={`inline-block px-2 py-0.5 rounded text-xs ${roleColor}`}>
              {roleName}
            </span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:bg-gray-50 flex-shrink-0"
          >
            Зураг солих
          </button>
        </div>

        <form onSubmit={handleSave}>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Нэр</label>
              <input
                value={form.first_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, first_name: e.target.value }))
                }
                placeholder="Нэр"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white text-gray-900"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Овог</label>
              <input
                value={form.last_name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, last_name: e.target.value }))
                }
                placeholder="Овог"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white text-gray-900"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">
                Ургийн овог
              </label>
              <input
                value={form.family_name}
                disabled
                placeholder="Ургийн овог"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">И-мэйл</label>
              <input
                value={form.email}
                disabled
                type="email"
                placeholder="И-мэйл"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Утасны дугаар</label>
              <input
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                type="tel"
                placeholder="88001122"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white text-gray-900"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Нэвтрэх нэр</label>
              <input
                value={form.username}
                disabled
                type="text"
                placeholder="Нэвтрэх нэр"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-xs text-gray-400 mb-1">Facebook ID</label>
              <input
                value={form.facebook_id}
                disabled
                type="text"
                placeholder="Facebook ID"
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-100 text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-between items-center gap-3">
            <div>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 border border-red-200 rounded-lg text-sm text-red-500 hover:bg-red-50"
              >
                Бүртгэлээ устгах
              </button>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    first_name: user?.first_name || "",
                    last_name: user?.last_name || "",
                    family_name: user?.family_name || "",
                    email: user?.email || "",
                    phone: user?.phone || "",
                    username: user?.username || "",
                    facebook_id: user?.facebook_id || "",
                  })
                }
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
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
          </div>
        </form>
      </div>

      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
        >
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-80">
            <p className="text-sm font-medium text-gray-900 mb-4">
              Профайл зураг солих
            </p>

            <div className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50 flex flex-col items-center">
              {avatarUrl.trim() ? (
                <img
                  src={avatarUrl.trim()}
                  alt="preview"
                  className="w-20 h-20 rounded-full object-cover mb-2 border border-gray-200 bg-white"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl mb-2">
                  +
                </div>
              )}
              <p className="text-xs text-gray-400 text-center">
                Зурагны линк (URL) оруулна уу
              </p>
            </div>

            <label className="block text-xs text-gray-400 mb-1">
              Зурагны URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => {
                setAvatarUrl(e.target.value);
                if (urlError) setUrlError("");
              }}
              placeholder="https://..."
              className={`w-full px-3 py-2 text-sm border rounded-lg bg-white text-gray-900 focus:outline-none mb-1 ${urlError
                  ? "border-red-400"
                  : "border-gray-200 focus:border-blue-400"
                }`}
            />
            {urlError && (
              <p className="text-xs text-red-500 mb-2">{urlError}</p>
            )}

            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => {
                  setShowModal(false);
                  setAvatarUrl("");
                  setUrlError("");
                }}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:bg-gray-50"
              >
                Цуцлах
              </button>
              <button
                onClick={handleAvatarSave}
                disabled={!avatarUrl.trim() || saving}
                className="px-3 py-1.5 bg-blue-500 text-white rounded-lg text-xs disabled:opacity-40 hover:bg-blue-600"
              >
                {saving ? "Хадгалж байна..." : "Хадгалах"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 100,
          }}
        >
          <div className="bg-white rounded-xl border border-gray-200 p-6 w-96 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-xl">!</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Бүртгэлээ устгах
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Таны бүх мэдээлэл бүрмөсөн устгагдах болно. Энэ үйлдлийг буцаах боломжгүй.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50"
              >
                Цуцлах
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600 disabled:opacity-50"
              >
                {deleting ? "Устгаж байна..." : "Тийм, устгах"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
