import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [identifier, setIdentifier] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!identifier) {
            setError("И-мэйл эсвэл утасны дугаар оруулна уу.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const isEmail = identifier.includes('@');
            const apiPath = isEmail ? 'otp/email' : 'otp/phone';
            
            const response = await fetch(`https://todu.mn/bs/lms/v1/${apiPath}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [isEmail ? 'email' : 'phone']: identifier }),
            });

            if (response.ok) {
                navigate('/team4/reset-password', { state: { identifier } });
            } else {
                const data = await response.json();
                setError(data.message || "Хэрэглэгч олдсонгүй.");
            }
        } catch (err) {
            setError("Сервертэй холбогдож чадсангүй.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-4 font-sans -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[500px] p-10 flex flex-col items-center">
                
                <div className="w-16 h-16 bg-[#fdf6ec] rounded-full flex items-center justify-center mb-6">
                    <span className="text-[#d97706] text-2xl font-medium">?</span>
                </div>

                <h1 className="text-xl font-bold text-gray-900 mb-2">Нууц үг сэргээх</h1>
                <p className="text-gray-500 text-[13px] leading-relaxed text-center mb-8 max-w-[320px]">
                    Бүртгэлтэй и-мэйл хаяг эсвэл утасны дугаараа оруулна уу. <br /> Баталгаажуулах код илгээнэ.
                </p>

                <form onSubmit={handleSubmit} className="w-full space-y-6">
                    {error && (
                        <div className="text-red-500 text-xs text-center bg-red-50 py-2 rounded-lg">
                            Алдаатай мэдээлэл байна
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-[13px] font-medium text-gray-700 ml-1">И-мэйл эсвэл Утасны дугаар</label>
                        <input
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full px-5 py-3.5 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-gray-800"
                            placeholder="И-мэйл эсвэл утасны дугаар"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl font-bold hover:bg-gray-50 active:scale-[0.98] transition-all shadow-sm disabled:opacity-50"
                    >
                        {loading ? "Илгээж байна..." : "Код илгээх"}
                    </button>

                    <div className="text-center mt-4">
                        <button 
                            type="button" 
                            onClick={() => navigate('/team4/login')} 
                            className="text-blue-500 text-[13px] font-medium hover:underline"
                        >
                            Нэвтрэх хуудас руу буцах
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPassword;