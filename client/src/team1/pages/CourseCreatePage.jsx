import { useState } from "react";
import { useNavigate } from "react-router-dom";

const schoolOptions = [
  { id: 1, name: "Мэдээлэл Холбооны Технологийн Сургууль" },
  { id: 2, name: "Геологи, Уул Уурхайн Сургууль" },
  { id: 3, name: "Менежментийн Сургууль" },
  { id: 4, name: "Хэрэглээний Шинжлэх Ухааны Сургууль" },
];

const categoryOptions = [
  { id: 1, name: "Програмчлал" },
  { id: 2, name: "Мэдээллийн систем" },
  { id: 3, name: "Сүлжээ" },
  { id: 4, name: "Өгөгдлийн сан" },
];

const accessTypeOptions = [
  { id: 1, name: "Нээлттэй" },
  { id: 2, name: "Хаалттай" },
];

const CourseCreatePage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    school_id: "",
    description: "",
    picture: "",
    start_on: "",
    end_on: "",
    priority: 1,
    access_type_id: "",
    credit: 3,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();

    const newCourse = {
      id: Date.now(),
      code: `C-${Date.now().toString().slice(-4)}`,
      ...formData,
    };

    const savedCourses = JSON.parse(localStorage.getItem("courses") || "[]");
    const updatedCourses = [...savedCourses, newCourse];
    localStorage.setItem("courses", JSON.stringify(updatedCourses));

    alert("Хичээл амжилттай бүртгэгдлээ");
    navigate("/team1/courses");
  };

  return (
    <div className="min-h-screen bg-[#efefef] p-6">
      <div className="mx-auto max-w-[1400px] rounded-[36px] bg-[#f8f8f8] p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/courses")}
              className="text-2xl font-bold text-gray-700"
            >
              ←
            </button>
            <h1 className="text-3xl font-extrabold text-blue-600">НҮҮР</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-[260px] items-center rounded-full border border-gray-400 bg-white px-4">
              <span className="text-gray-500">⌕</span>
              <input
                type="text"
                placeholder="Хайх..."
                className="ml-2 w-full bg-transparent text-sm outline-none"
              />
            </div>

            <button className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-50 text-2xl text-blue-500">
              👤
            </button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 lg:col-span-2">
            <div className="min-h-[650px] rounded-[44px] bg-gradient-to-b from-[#4b8cff] to-[#173f96] p-6 shadow-lg"></div>
          </div>

          <div className="col-span-12 lg:col-span-10">
            <h2 className="mb-8 text-center text-5xl font-extrabold text-[#111827]">
              Шинэ хичээл бүртгэх
            </h2>

            <form
              onSubmit={handleSave}
              className="mx-auto max-w-4xl rounded-[28px] bg-white p-10 shadow-xl"
            >
              <div className="grid grid-cols-12 gap-x-8 gap-y-6">
                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Хичээлийн нэр
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Хичээлийн нэр оруулна уу"
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                    required
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Ангилал
                </label>
                <div className="col-span-12 md:col-span-9">
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                    required
                  >
                    <option value="">Ангилал сонгох</option>
                    {categoryOptions.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Сургууль
                </label>
                <div className="col-span-12 md:col-span-9">
                  <select
                    name="school_id"
                    value={formData.school_id}
                    onChange={handleChange}
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                    required
                  >
                    <option value="">Сургууль сонгох</option>
                    {schoolOptions.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Кредит
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="number"
                    name="credit"
                    value={formData.credit}
                    onChange={handleChange}
                    min="1"
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Хандалтын төрөл
                </label>
                <div className="col-span-12 md:col-span-9">
                  <select
                    name="access_type_id"
                    value={formData.access_type_id}
                    onChange={handleChange}
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  >
                    <option value="">Төрөл сонгох</option>
                    {accessTypeOptions.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Эхлэх огноо
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="date"
                    name="start_on"
                    value={formData.start_on}
                    onChange={handleChange}
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Дуусах огноо
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="date"
                    name="end_on"
                    value={formData.end_on}
                    onChange={handleChange}
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Зураг
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="text"
                    name="picture"
                    value={formData.picture}
                    onChange={handleChange}
                    placeholder="Зургийн URL оруулна уу"
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Эрэмбэ
                </label>
                <div className="col-span-12 md:col-span-9">
                  <input
                    type="number"
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    min="1"
                    className="h-14 w-full rounded-md border border-gray-300 px-4 text-lg outline-none"
                  />
                </div>

                <label className="col-span-12 md:col-span-3 pt-3 text-xl font-bold text-gray-800">
                  Товч тайлбар
                </label>
                <div className="col-span-12 md:col-span-9">
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Товч тайлбар оруулна уу"
                    rows="5"
                    className="w-full rounded-md border border-gray-300 px-4 py-4 text-lg outline-none"
                  />
                </div>
              </div>

              <div className="mt-10 flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => navigate("/team1/courses")}
                  className="rounded-2xl border border-gray-300 bg-gray-100 px-8 py-3 text-lg font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Буцах
                </button>

                <button
                  type="submit"
                  className="rounded-2xl bg-blue-600 px-8 py-3 text-lg font-semibold text-white shadow hover:bg-blue-700"
                >
                  Хадгалах
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCreatePage;