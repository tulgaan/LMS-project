import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../utils/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const { user, login } = useAuth();

    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);


    if (user) return <Navigate to="/team4/schools/current" replace />;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (value.trim() !== "") {
            setErrors({ ...errors, [name]: "" });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        let newErrors = {};

        if (!formData.username) {
            newErrors.username = "И-мэйл хаяг эсвэл утас оруулна уу.";
        }
        if (!formData.password) {
            newErrors.password = "Нууц үг оруулна уу.";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);

        try {

            await login(formData.username, formData.password);
            navigate('/team4/schools/current', { replace: true });
        } catch (error) {
            setErrors({ general: error.message || "И-мэйл эсвэл нууц үг буруу байна" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-4 font-sans -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[500px] p-10 flex flex-col items-center">


                <h1 className="text-xl font-bold text-gray-900 mb-2">Системд нэвтрэх</h1>
                <p className="text-gray-500 text-[13px] mb-8 text-center">
                    Бүртгэлтэй и-мэйл болон нууц үгээ оруулна уу
                </p>

                <form onSubmit={handleSubmit} className="w-full space-y-5">
                    {errors.general && (
                        <div className="bg-[#fef2f2] border border-[#fee2e2] text-[#b91c1c] text-sm py-3 px-4 rounded-2xl text-center mb-4">
                            {errors.general}
                        </div>
                    )}

                    <div className="space-y-1.5">
                        <label className="text-[13px] font-medium text-gray-700 ml-1">И-мэйл хаяг</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="example@must.edu.mn"
                            className={`w-full px-5 py-3.5 bg-white border rounded-2xl outline-none transition-all ${errors.username || errors.general ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'
                                }`}
                        />
                        {errors.username && <p className="text-[#b91c1c] text-xs mt-1 ml-1">{errors.username}</p>}
                    </div>

                    <div className="space-y-1.5 relative">
                        <label className="text-[13px] font-medium text-gray-700 ml-1">Нууц үг</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className={`w-full px-5 py-3.5 bg-white border rounded-2xl outline-none transition-all pr-16 ${errors.password || errors.general ? 'border-red-300 focus:border-red-400' : 'border-gray-200 focus:border-blue-500'
                                    }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 text-sm hover:text-gray-600 font-medium"
                            >
                                {showPassword ? "нуух" : "харах"}
                            </button>
                        </div>
                        {errors.password && <p className="text-[#b91c1c] text-xs mt-1 ml-1">{errors.password}</p>}
                    </div>

                    <div className="flex justify-end pr-1">
                        <button
                            type="button"
                            onClick={() => navigate('/team4/forgotpassword')}
                            className="text-blue-500 text-[13px] font-medium hover:underline"
                        >
                            Нууц үгээ мартсан уу?
                        </button>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl font-bold hover:bg-gray-50 active:scale-[0.98] transition-all shadow-sm mt-2"
                    >
                        {loading ? "Түр хүлээнэ үү..." : (errors.general ? "Дахин оролдох" : "Нэвтрэх")}
                    </button>

                    <div className="relative flex items-center justify-center my-6">
                        <div className="border-t border-gray-100 w-full"></div>
                        <span className="bg-white px-4 text-gray-400 text-xs absolute">эсвэл</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/team4/register')}
                        className="w-full py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl font-bold hover:bg-gray-50 active:scale-[0.98] transition-all shadow-sm"
                    >
                        Шинээр бүртгүүлэх
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
