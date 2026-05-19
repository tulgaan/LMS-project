import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getImageUrl, getStoredUserId } from "../utils/api";

const BASE_URL = "https://todu.mn/bs/lms/v1";

const getToken = () => {
  return localStorage.getItem("access_token") || localStorage.getItem("accessToken") || "";
};

const UserEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    family_name: "",
    email: "",
    phone: "",
    role_id: 5,
  });
  const fileRef = useRef();

  useEffect(() => {
    const fetchUser = async () => {
      const token = getToken();
      if (!token) {
        setError("Та дахин нэвтэрнэ үү");
        setFetching(false);
        return;
      }

      try {
        const response = await fetch(`${BASE_URL}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          setForm({
            first_name: data.first_name || "",
            last_name: data.last_name || "",
            family_name: data.family_name || "",
            email: data.email || "",
            phone: data.phone || "",
            role_id: data.role?.id || 5,
          });
          if (data.picture) {
            setAvatarPreview(getImageUrl(data.picture));
          }
        } else {
          setError("Хэрэглэгчийн мэдээллийг ачаалж чадсангүй");
        }
      } catch (err) {
        setError("Сервертэй холбогдоход алдаа гарлаа");
      } finally {
        setFetching(false);
      }
    };

    if (id) fetchUser();
  }, [id]);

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

    const token = getToken();
    if (!token) {
      setError("Та дахин нэвтэрнэ үү");
      setLoading(false);
      return;
    }

    try {
      // 1. Хэрэглэгчийн мэдээллийг шинэчлэх
      const response = await fetch(`${BASE_URL}/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Мэдээлэл засахад алдаа гарлаа");
      }


      if (avatarFile) {
        const fd = new FormData();
        fd.append("picture", avatarFile);
        const actingUserId = getStoredUserId();
        if (actingUserId != null) fd.append("current_user", String(actingUserId));

        await fetch(`${BASE_URL}/users/${id}/picture`, {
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

  if (fetching) {
    return (
      <div className="bg-gray-50 min-h-screen p-6">
        <div className="max-w-xl mx-auto text-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-xl mx-auto">
        <div className="mb-5">
          <p className="text-xs text-gray-400 mb-1">
            Нүүр / Хэрэглэгчид / Засах
          </p>
          <h2 className="text-lg font-medium text-gray-900">Мэдээлэл засах</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-500 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {/* Avatar - UI хэвээр */}
            <div className="bg-gray-50 border-b border-gray-100 p-5 flex items-center gap-4">
              <div
                onClick={() => fileRef.current?.click()}
                className="rounded-full overflow-hidden flex-shrink-0 cursor-pointer border border-gray-200"
                style={{ width: 68, height: 68 }}
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-blue-50 flex items-center justify-center text-blue-800 font-medium text-base">
                    {form.last_name?.[0]}{form.first_name?.[0]}
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-800 mb-0.5">
                  {form.last_name} {form.first_name}
                </p>
                <p className="text-xs text-gray-400 mb-2">{form.email}</p>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50"
                >
                  Зураг солих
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
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Овог</label>
                  <input
                    type="text"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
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
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="mb-3">
                <label className="block text-xs text-gray-400 mb-1">И-мэйл</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="mb-5">
                <label className="block text-xs text-gray-400 mb-1">Утасны дугаар</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white"
                />
              </div>

              <div className="border-t border-gray-100 pt-5 mb-5">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
                  Эрх
                </p>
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
                  {loading ? "Хадгалж байна..." : "Хадгалах"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserEdit;