import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const ResetPassword = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    
    const [otp, setOtp] = useState(new Array(6).fill(""));
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [timer, setTimer] = useState(45);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const identifier = state?.identifier || "таны и-мэйл";

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer(timer - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleOtpChange = (element, index) => {
        if (isNaN(element.value)) return false;

        setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

        if (element.nextSibling && element.value !== "") {
            element.nextSibling.focus();
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        const finalOtp = otp.join("");

        if (finalOtp.length < 6) {
            setError("Баталгаажуулах кодыг бүрэн оруулна уу.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Нууц буруу байна.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const isEmail = identifier.includes('@');
            const loginPath = isEmail ? 'otp/email/login' : 'otp/phone/login';
            
            const loginRes = await fetch(`https://todu.mn/bs/lms/v1/${loginPath}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    [isEmail ? 'email' : 'phone']: identifier,
                    code: finalOtp,
                    push_token: "web"
                }),
            });

            const loginData = await loginRes.json();

            if (loginRes.ok && loginData.status === "success") {
                const resetRes = await fetch(`https://todu.mn/bs/lms/v1/users/password`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${loginData.access_token}`
                    },
                    body: JSON.stringify({ password: newPassword }),
                });

                if (resetRes.ok) {
                    alert("Нууц үг амжилттай шинэчлэгдлээ!");
                    navigate('/login');
                } else {
                    setError("Нууц үг шинэчлэхэд алдаа гарлаа.");
                }
            } else {
                setError(loginData.message || "Код буруу байна.");
            }
        } catch (err) {
            setError("Сервертэй холбогдоход алдаа гарлаа.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center p-4 -my-6 -mx-4 sm:-m-6 md:-my-10 md:-mx-8">
            <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 w-full max-w-[500px] p-10 flex flex-col items-center">
                
                <div className="w-16 h-16 bg-[#eefaf3] rounded-full flex items-center justify-center mb-6">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 6L9 17L4 12" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>

                <h1 className="text-xl font-bold text-gray-900 mb-2">Шинэ нууц үг тохируулах</h1>
                <p className="text-gray-500 text-sm text-center mb-8">
                    И-мэйл рүү илгээсэн 6 оронтой кодыг оруулна уу
                </p>

                <form onSubmit={handleReset} className="w-full">
                    {error && <div className="mb-4 text-red-500 text-xs text-center">{error}</div>}

                    <div className="flex flex-col items-end mb-6">
                        <div className="flex justify-between w-full gap-2 mb-2">
                            {otp.map((data, index) => (
                                <input
                                    key={index}
                                    type="text"
                                    maxLength="1"
                                    className="w-full h-14 border border-gray-200 rounded-xl text-center text-xl font-bold focus:border-blue-500 outline-none transition-all"
                                    value={data}
                                    onChange={e => handleOtpChange(e.target, index)}
                                    onFocus={e => e.target.select()}
                                />
                            ))}
                        </div>
                        <span className="text-xs text-gray-400">
                            00:{timer < 10 ? `0${timer}` : timer} үлдсэн
                        </span>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div>
                            <label className="text-xs font-medium text-gray-600 mb-1 block">Шинэ нууц үг</label>
                            <input
                                type="password"
                                placeholder="Шинэ нууц үг"
                                className="w-full px-5 py-3.5 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-500 transition-all"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="text-xs font-medium text-gray-600 mb-1 block">Нууц үг давтах</label>
                            <input
                                type="password"
                                placeholder="Нууц үг давтах"
                                className="w-full px-5 py-3.5 bg-white border border-gray-200 rounded-2xl outline-none focus:border-blue-500 transition-all"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl font-bold hover:bg-gray-50 transition-all shadow-sm"
                    >
                        {loading ? "Түр хүлээнэ үү..." : "Нууц үг шинэчлэх"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;