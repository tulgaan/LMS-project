import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const UserCreate = () => {
  const navigate = useNavigate();
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    family_name: "",
    email: "",
    username: "",
    password: "",
    phone: "",
    facebook_id: "",
    role_id: 5,
  });
  const fileRef = useRef();

  function handleAvatarChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target.result);
    reader.readAsDataURL(file);
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");


    if (!form.first_name || !form.last_name || !form.email || !form.username || !form.password) {
      setError("Бүх шаардлагатай талбарыг бөглөнө үү");
      setLoading(false);
      return;
    }

    const token = getToken();
    if (!token) {
      setError("Та дахин нэвтэрнэ үү");
      setLoading(false);
      return;
    }

    try {

      const response = await fetch(`${BASE_URL}/users`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Хэрэглэгч бүртгэхэд алдаа гарлаа");
      }

      const newUser = await response.json();


      if (avatarFile) {
        const fd = new FormData();
        fd.append("picture", avatarFile);
        fd.append("current_user", String(newUser.id));

        await fetch(`${BASE_URL}/users/${newUser.id}/picture`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
      }

      navigate("/team4/users");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-xl mx-auto">
        <div className="mb-5">
          <p className="text-xs text-gray-400 mb-1">
            <span
              className="cursor-pointer hover:text-gray-600"
              onClick={() => navigate("/team4/users")}
            >
              Хэрэглэгчид
            </span>
            {" / Шинэ"}
          </p>
          <h2 className="text-lg font-medium text-gray-900">Шинэ хэрэглэгч бүртгэх</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {/* Avatar header - UI хэвээр */}
            <div className="bg-gray-50 border-b border-gray-100 p-5 flex items-center gap-4">
              <div
                onClick={() => fileRef.current?.click()}
                className="flex-shrink-0 rounded-full overflow-hidden cursor-pointer"
                style={{
                  width: 68,
                  height: 68,
                  border: avatarPreview
                    ? "1px solid #e5e7eb"
                    : "1.5px dashed #93c5fd",
                }}
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    className="w-full h-full object-cover"
                    alt="avatar"
                  />
                ) : (
                  <div className="w-full h-full bg-blue-50 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 5v14M5 12h14"
                        stroke="#93c5fd"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800 mb-1">Профайл зураг</p>
                <p className="text-xs text-gray-400 mb-2">JPG, PNG — 5MB хүртэл</p>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50"
                >
                  Зураг сонгох
                </button>
                {avatarFile && (
                  <p className="text-xs text-gray-400 mt-1">{avatarFile.name}</p>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>
            </div>

            <div className="p-6">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
                Үндсэн мэдээлэл
              </p>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Нэр</label>
                  <input
                    type="text"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    placeholder="Нэр"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Овог</label>
                  <input
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    placeholder="Овог"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="block text-xs text-gray-400 mb-1">Ургийн овог</label>
                <input
                  type="text"
                  name="family_name"
                  value={form.family_name}
                  onChange={handleChange}
                  placeholder="Ургийн овог"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="mb-3">
                <label className="block text-xs text-gray-400 mb-1">Нэвтрэх нэр</label>
                <input
                  type="text"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Нэвтрэх нэр"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                  required
                />
              </div>

              <div className="mb-5">
                <label className="block text-xs text-gray-400 mb-1">И-мэйл</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="block text-xs text-gray-400 mb-1">Утасны дугаар</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="88001122"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="mb-3">
                <label className="block text-xs text-gray-400 mb-1">Facebook ID</label>
                <input
                  type="text"
                  name="facebook_id"
                  value={form.facebook_id}
                  onChange={handleChange}
                  placeholder="FB ID оруулна уу"
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="border-t border-gray-100 pt-5 mb-5">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
                  Эрх ба нэвтрэлт
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Үүрэг</label>
                    <select
                      name="role_id"
                      value={form.role_id}
                      onChange={handleChange}
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400"
                    >
                      <option value="5">Оюутан</option>
                      <option value="4">Багш</option>
                      <option value="3">Сургуулийн админ</option>
                      <option value="1">Системийн админ</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Нууц үг</label>
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => navigate("/team4/users")}
                  className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
                >
                  Цуцлах
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium disabled:opacity-50"
                >
                  {loading ? "Бүртгэж байна..." : "Бүртгэх"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserCreate;