import { useState } from "react";
import { Link, useParams } from "react-router-dom";

const students = [
  { id: 1, code: "B231940036", name: "Санчирмаа" },
  { id: 2, code: "B231940039", name: "Энхцэцэг" },
  { id: 3, code: "B231940033", name: "Золзаяа" },
  { id: 4, code: "B231940107", name: "Номин" },
  { id: 5, code: "B231930019", name: "Болормаа" },
  { id: 6, code: "B231930021", name: "Тэмүүлэн" },
];

const StudentChatPage = () => {
  const { student_id } = useParams();
  const student = students.find((s) => String(s.id) === String(student_id));

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Сайн байна уу, багшаа?",
      sender: "student",
    },
  ]);

  if (!student) {
    return <div>Оюутан олдсонгүй.</div>;
  }

  const handleSend = () => {
    if (!message.trim()) return;

    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: message,
        sender: "teacher",
      },
    ]);
    setMessage("");
  };

  return (
    <div className="max-w-[1000px]">
      <div className="flex items-center gap-4 mb-6">
        <Link
          to={`/team1/students/${student.id}`}
          className="text-3xl text-blue-600"
        >
          ←
        </Link>
        <div className="text-sm text-blue-700 font-semibold">
          {student.name.toUpperCase()} {student.code}
        </div>
      </div>

      <div className="bg-white border border-slate-300 rounded-[16px] shadow-sm overflow-hidden">
        <div className="px-4 py-2 border-b text-sm text-blue-700 font-semibold flex items-center justify-between">
          <span>{student.name.toUpperCase()}</span>
          <span>×</span>
        </div>

        <div className="h-[300px] p-4 space-y-3 overflow-y-auto bg-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[70%] px-3 py-2 rounded-lg text-sm ${
                msg.sender === "teacher"
                  ? "ml-auto bg-blue-500 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="border-t p-3 flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Мессеж бичих..."
            className="flex-1 border rounded px-3 py-2 text-sm outline-none"
          />
          <button
            onClick={handleSend}
            className="bg-green-500 hover:bg-green-600 text-white text-xs px-4 py-2 rounded"
          >
            ИЛГЭЭХ
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentChatPage;