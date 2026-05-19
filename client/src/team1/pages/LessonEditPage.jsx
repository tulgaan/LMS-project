import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const LessonEditPage = () => {
  const { course_id, lesson_id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    type_id: "20",
    content: "",
    point: "0",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`https://todu.mn/bs/lms/v1/lessons/${lesson_id}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    })
      .then((r) => r.json())
      .then((data) => {
        setForm({
          name: data.name || "",
          type_id: String(data.type_id || "20"),
          content: data.content || "",
          point: String(data.point || "0"),
        });
      });
  }, [lesson_id]);

  const handle = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://todu.mn/bs/lms/v1/lessons/${lesson_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(form),
        }
      );
      if (!res.ok) throw new Error("Хадгалахад алдаа гарлаа");
      navigate(`/team1/courses/${course_id}/lessons/${lesson_id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 p-6 max-w-xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Сэдэв засах</h1>
        <button
          onClick={() => navigate(`/team1/courses/${course_id}/lessons/${lesson_id}`)}
          className="bg-gray-100 px-4 py-2 rounded text-sm hover:bg-gray-200"
        >
          Буцах
        </button>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-3 rounded mb-4 text-sm">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Сэдвийн нэр
          </label>
          <input
            name="name"
            value={form.name}
            onChange={handle}
            required
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Төрөл
          </label>
          <select
            name="type_id"
            value={form.type_id}
            onChange={handle}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="20">Лекц</option>
            <option value="21">Семинар</option>
            <option value="22">Лаборатори</option>
            <option value="23">Бие даалт</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Агуулга
          </label>
          <textarea
            name="content"
            value={form.content}
            onChange={handle}
            rows={5}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Оноо
          </label>
          <input
            type="number"
            name="point"
            value={form.point}
            onChange={handle}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition text-sm"
        >
          {loading ? "Хадгалж байна..." : "Хадгалах"}
        </button>
      </form>
    </div>
  );
};

export default LessonEditPage;