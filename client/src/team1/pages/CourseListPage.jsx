import { useEffect, useMemo, useState } from "react";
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

const SideButton = ({ text, symbol, onClick }) => (
  <button
    onClick={onClick}
    className="flex w-full items-center gap-3 rounded-2xl bg-[#4b8cff]/30 px-4 py-4 text-left text-white shadow hover:bg-[#4b8cff]/50"
  >
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-lg font-bold">
      {symbol}
    </div>
    <span className="whitespace-pre-line text-base font-semibold leading-5">
      {text}
    </span>
  </button>
);

const CourseListPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedSchool, setSelectedSchool] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    const savedCourses = JSON.parse(localStorage.getItem("courses") || "[]");
    setCourses(Array.isArray(savedCourses) ? savedCourses : []);
  }, []);

  const getSchoolName = (id) =>
    schoolOptions.find((s) => Number(s.id) === Number(id))?.name || "-";

  const getCategoryName = (id) =>
    categoryOptions.find((c) => Number(c.id) === Number(id))?.name || "-";

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const keyword = searchText.toLowerCase();

      const matchesSearch =
        course.name?.toLowerCase().includes(keyword) ||
        course.code?.toLowerCase().includes(keyword) ||
        course.description?.toLowerCase().includes(keyword);

      const matchesSchool = selectedSchool
        ? Number(course.school_id) === Number(selectedSchool)
        : true;

      const matchesCategory = selectedCategory
        ? Number(course.category_id) === Number(selectedCategory)
        : true;

      return matchesSearch && matchesSchool && matchesCategory;
    });
  }, [courses, searchText, selectedSchool, selectedCategory]);

  const handleDelete = (id) => {
    const updatedCourses = courses.filter((course) => course.id !== id);
    setCourses(updatedCourses);
    localStorage.setItem("courses", JSON.stringify(updatedCourses));
  };

  return (
    <div className="min-h-screen bg-[#ececec] p-5">
      <div className="mx-auto max-w-[1450px] rounded-[38px] bg-[#f7f7f7] p-5 shadow-xl">
        <p className="mb-2 text-sm text-gray-500">Сургуулийн жагсаалт:Админ</p>

        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/team1/schools")}
              className="text-2xl font-bold text-gray-700"
            >
              ←
            </button>
            <h1 className="text-4xl font-extrabold text-[#315efb]">НҮҮР</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-12 w-[250px] items-center rounded-full border border-gray-400 bg-white px-4">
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
          <div className="col-span-12 lg:col-span-3">
            <div className="min-h-[620px] rounded-[42px] bg-gradient-to-b from-[#4b8cff] to-[#173f96] p-6 shadow-lg">
              <div className="mt-20 space-y-4">
                <SideButton
                  text={"Шинэ хичээл\nбүртгэх"}
                  symbol="📁➕"
                  onClick={() => navigate("/team1/courses/create")}
                />
                <SideButton
                  text={"Ангилал\nудирдах"}
                  symbol="☰"
                  onClick={() => navigate("/team1/categories")}
                />
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-9">
            <h2 className="mb-6 text-center text-5xl font-extrabold text-[#111827]">
              Хичээлийн жагсаалт
            </h2>

            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-col gap-4 md:flex-row">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="h-14 min-w-[220px] rounded-xl bg-[#5166f6] px-4 text-lg font-semibold text-white outline-none"
                >
                  <option value="">Бүх ангилал</option>
                  {categoryOptions.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                      className="bg-white text-black"
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedSchool}
                  onChange={(e) => setSelectedSchool(e.target.value)}
                  className="h-14 min-w-[220px] rounded-xl border border-gray-300 bg-white px-4 text-lg text-gray-600 outline-none"
                >
                  <option value="">Сургууль</option>
                  {schoolOptions.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex h-14 min-w-[220px] items-center rounded-xl border border-gray-300 bg-white px-4">
                <span className="text-gray-500">⌕</span>
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Хайх"
                  className="ml-2 w-full bg-transparent text-lg outline-none"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-[22px] bg-white shadow-lg">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#f1f1f1] text-left text-gray-700">
                    <tr>
                      <th className="px-4 py-4">#</th>
                      <th className="px-4 py-4">Зураг</th>
                      <th className="px-4 py-4">Хичээлийн код</th>
                      <th className="px-4 py-4">Хичээлийн нэр</th>
                      <th className="px-4 py-4">Ангилал</th>
                      <th className="px-4 py-4">Кредит</th>
                      <th className="px-4 py-4">Сургууль</th>
                      <th className="px-4 py-4">Хандалт</th>
                      <th className="px-4 py-4">Үйлдэл</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCourses.length > 0 ? (
                      filteredCourses.map((course, index) => (
                        <tr
                          key={course.id}
                          className="border-t border-gray-200 text-gray-800"
                        >
                          <td className="px-4 py-4">{index + 1}</td>

                          <td className="px-4 py-4">
                            {course.picture ? (
                              <img
                                src={course.picture}
                                alt={course.name || "course"}
                                className="h-14 w-20 rounded-lg border object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <span className="text-gray-400">Зураггүй</span>
                            )}
                          </td>

                          <td className="px-4 py-4 font-medium">
                            {course.code || "-"}
                          </td>
                          <td className="px-4 py-4">{course.name || "-"}</td>
                          <td className="px-4 py-4">
                            {getCategoryName(course.category_id)}
                          </td>
                          <td className="px-4 py-4">{course.credit || "-"}</td>
                          <td className="px-4 py-4 max-w-[220px]">
                            {getSchoolName(course.school_id)}
                          </td>

                          <td className="px-4 py-4">
                            {course.access_type_id === "1"
                              ? "Нээлттэй"
                              : course.access_type_id === "2"
                              ? "Хаалттай"
                              : "-"}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3 text-xl">
                              <button
                                onClick={() =>
                                  navigate(`/team1/courses/${course.id}/edit`)
                                }
                                className="text-green-500 hover:opacity-70"
                                title="Засах"
                              >
                                ✎
                              </button>
                              <button
                                onClick={() => handleDelete(course.id)}
                                className="text-pink-500 hover:opacity-70"
                                title="Устгах"
                              >
                                🗑
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="9"
                          className="px-4 py-12 text-center text-gray-500"
                        >
                          Бүртгэсэн хичээл алга
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-center gap-5 text-lg">
              <button className="text-gray-700">&lt;</button>
              <button className="rounded-md bg-[#ede9fe] px-3 py-1 text-[#5b4bdb]">
                1
              </button>
              <button>2</button>
              <button>3</button>
              <button className="text-gray-700">&gt;</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseListPage;