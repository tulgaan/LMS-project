import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const navigate = useNavigate();
  const API_URL = "https://todu.mn/bs/lms/v1";

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    phone: '',
    facebook_id: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (value.trim() !== "") {
      setErrors({ ...errors, [name]: "" });
    }
    setServerError(""); 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    
    let newErrors = {};
    Object.keys(formData).forEach(key => {
        if (!formData[key] && key !== 'facebook_id') {
            newErrors[key] = "Энэ талбарыг бөглөнө үү.";
        }
    });

    if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setIsSuccess(true); 
      } else {
        const rawError = (data.cause || data.message || "").toString();
        let errorMsg = "Бүртгэх явцад алдаа гарлаа.";
        if (rawError.includes("ORA-00001")) {
          if (rawError.includes("PHONE")) errorMsg = "Энэ утасны дугаар аль хэдийн бүртгэгдсэн байна.";
          else if (rawError.includes("USERNAME")) errorMsg = "Энэ нэвтрэх нэр бүртгэлтэй байна.";
          else if (rawError.includes("EMAIL")) errorMsg = "Энэ цахим шуудан бүртгэлтэй байна.";
        } else {
          errorMsg = data.message || "Сервер дээр алдаа гарлаа.";
        }
        setServerError(errorMsg);
      }
    } catch (error) {
      setServerError("Сервертэй холбогдоход алдаа гарлаа.");
    } finally {
      setLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-4 -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[500px] p-10 flex flex-col items-center text-center animate-in fade-in zoom-in duration-300">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 ring-8 ring-green-50">
            <svg 
              className="w-10 h-10 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="3" 
                d="M5 13l4 4L19 7"
              ></path>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">Бүртгэл амжилттай!</h1>
          <p className="text-gray-500 mb-8">
            Таны бүртгэл амжилттай үүслээ.
          </p>
          <button
            onClick={() => navigate('/team4/login')}
            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-lg"
          >
            Нэвтрэх хэсэг рүү очих
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-0 font-sans -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
      <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[650px] p-1 md:p-10 flex flex-col items-center">
        
        <h1 className="text-xl font-bold text-gray-900 mb-2">Шинэ бүртгэл үүсгэх</h1>
        <p className="text-gray-500 text-[13px] mb-6 text-center">
          Системд нэвтрэхийн тулд мэдээллээ үнэн зөв оруулна уу
        </p>

        {serverError && (
          <div className="w-full mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3">
            <p className="text-red-600 text-[13px] font-medium">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Нэр</label>
            <input
              type="text"
              name="first_name"
              placeholder="Өөрийн нэр"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.first_name ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.first_name}
            />
            {errors.first_name && <p className="text-red-500 text-[11px] ml-1">{errors.first_name}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Овог</label>
            <input
              type="text"
              name="last_name"
              placeholder="Эцэг/Эхийн нэр"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.last_name ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.last_name}
            />
            {errors.last_name && <p className="text-red-500 text-[11px] ml-1">{errors.last_name}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Утасны дугаар</label>
            <input
              type="text"
              name="phone"
              placeholder="88xxxxxx"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.phone ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.phone}
            />
            {errors.phone && <p className="text-red-500 text-[11px] ml-1">{errors.phone}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Нэвтрэх нэр</label>
            <input
              type="text"
              name="username"
              placeholder="username"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.username ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.username}
            />
            {errors.username && <p className="text-red-500 text-[11px] ml-1">{errors.username}</p>}
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Цахим шуудан</label>
            <input
              type="email"
              name="email"
              placeholder="example@must.edu.mn"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.email ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.email}
            />
            {errors.email && <p className="text-red-500 text-[11px] ml-1">{errors.email}</p>}
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Нууц үг</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all ${errors.password ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'}`}
              onChange={handleChange}
              value={formData.password}
            />
            {errors.password && <p className="text-red-500 text-[11px] ml-1">{errors.password}</p>}
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="text-[13px] font-medium text-gray-700 ml-1">Facebook ID</label>
            <input
              type="text"
              name="facebook_id"
              placeholder="FB ID оруулна уу"
              className={`w-full px-5 py-3 bg-white border rounded-2xl outline-none transition-all border-gray-200 focus:border-blue-500`}
              onChange={handleChange}
              value={formData.facebook_id}
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-3 mt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 active:scale-[0.98] transition-all shadow-sm disabled:opacity-50"
            >
              {loading ? "Түр хүлээнэ үү..." : "Бүртгүүлэх"}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-full py-3 text-gray-500 text-[13px] font-medium hover:text-blue-500 transition-colors"
            >
              Буцах
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;