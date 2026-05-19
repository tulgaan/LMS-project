import { useNavigate } from "react-router-dom";

const schools = [
  { id: 1, name: "Мэдээлэл Холбоо Технологийн Сургууль", city: "Улаанбаатар" },
  { id: 2, name: "Геологи, Уул Уурхайн Сургууль", city: "Улаанбаатар" },
  { id: 3, name: "Менежментийн Сургууль", city: "Улаанбаатар" },
  { id: 4, name: "Хэрэглээний Шинжлэх Ухааны Сургууль", city: "Улаанбаатар" },
];

const newSchools = [
  { id: 1, name: "Мэдээлэл Холбоо Технологийн Сургууль", date: "2026.03.03", progress: 80 },
  { id: 2, name: "Геологи, Уул Уурхайн Сургууль", date: "2026.03.03", progress: 55 },
];

const ActionCard = ({ title, symbol, active = false, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left shadow-md transition hover:scale-[1.02] ${
        active
          ? "border-blue-500 bg-blue-600 text-white"
          : "border-gray-200 bg-white text-gray-800"
      }`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold ${
          active ? "bg-blue-500/30 text-white" : "bg-gray-100 text-gray-600"
        }`}
      >
        {symbol}
      </div>
      <span className="text-sm font-semibold leading-5">{title}</span>
    </button>
  );
};

const SideButton = ({ text, symbol, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl bg-blue-400/30 px-4 py-4 text-left text-white shadow hover:bg-blue-400/50"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-lg font-bold">
        {symbol}
      </div>
      <span className="whitespace-pre-line text-base font-semibold leading-5">
        {text}
      </span>
    </button>
  );
};

const SchoolAdminPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#efefef] p-6">
      <div className="mx-auto max-w-[1400px] rounded-[36px] bg-[#f8f8f8] p-6 shadow-xl">
        <p className="mb-3 text-sm text-gray-500">
          Сургуулийн хуудас: 1 Админд харагдах хуудас
        </p>

        <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="text-2xl font-bold text-gray-700"
            >
              ←
            </button>
            <h1 className="text-3xl font-extrabold text-[#0f172a]">НҮҮР</h1>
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

        <h2 className="mb-6 text-4xl font-extrabold text-[#111827]">
          Сургуулийн Удирдлагын самбар
        </h2>

        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 lg:col-span-3">
            <div className="h-full min-h-[630px] rounded-[44px] bg-gradient-to-b from-[#4b8cff] to-[#173f96] p-6 shadow-lg">
              <div className="mt-10 space-y-5">
                <SideButton
                  text={"Шинэ хичээл\nбүртгэх"}
                  symbol="＋"
                  onClick={() => navigate("/team1/courses/create")}
                />
                <SideButton
                  text={"Ангилал\nудирдах"}
                  symbol="☰"
                  onClick={() => navigate("/team1/categories")}
                />
                <SideButton
                  text={"Хичээлийн\nжагсаалт"}
                  symbol="▣"
                  onClick={() => navigate("/team1/courses")}
                />
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-9">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 grid grid-cols-1 gap-4 md:grid-cols-4">
                <ActionCard
                  title="Сургуулийн жагсаалт"
                  symbol="▦"
                  onClick={() => navigate("/team1/schools")}
                />
                <ActionCard
                  title="Шинэ сургууль бүртгэх"
                  symbol="＋"
                  active
                  onClick={() => navigate("/team1/schools/create")}
                />
                <ActionCard
                  title="Сургуулийн мэдээлэл харах"
                  symbol="◉"
                  onClick={() => navigate("/team1/schools/1")}
                />
                <ActionCard
                  title="Сургуулийн мэдээлэл засах"
                  symbol="✎"
                  onClick={() => navigate("/team1/schools/1/edit")}
                />
              </div>

              <div className="col-span-12 xl:col-span-8">
                <div className="rounded-[24px] bg-white p-5 shadow-lg">
                  <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <h3 className="text-2xl font-bold text-gray-800">
                      Сургуулийн жагсаалт
                    </h3>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex h-10 items-center rounded-full border border-gray-300 px-3">
                        <span className="text-sm text-gray-500">⌕</span>
                        <input
                          placeholder="Хайх..."
                          className="ml-2 w-28 bg-transparent text-sm outline-none"
                        />
                      </div>

                      <select className="h-10 rounded-full border border-gray-300 px-4 text-sm outline-none">
                        <option>Бүгд</option>
                        <option>Идэвхтэй</option>
                        <option>Идэвхгүй</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b text-left text-gray-500">
                          <th className="px-3 py-3">#</th>
                          <th className="px-3 py-3">Сургуулийн нэр</th>
                          <th className="px-3 py-3">Байршил</th>
                          <th className="px-3 py-3">Үйлдэл</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schools.map((school) => (
                          <tr key={school.id} className="border-b last:border-b-0">
                            <td className="px-3 py-3">{school.id}</td>
                            <td className="px-3 py-3 font-medium text-gray-800">
                              {school.name}
                            </td>
                            <td className="px-3 py-3 text-gray-600">{school.city}</td>
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => navigate(`/team1/schools/${school.id}`)}
                                  className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-gray-200"
                                >
                                  Харах
                                </button>
                                <button
                                  onClick={() => navigate(`/team1/schools/${school.id}/edit`)}
                                  className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600 hover:bg-gray-200"
                                >
                                  Засах
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-5 rounded-[24px] bg-white p-5 shadow-lg">
                  <h3 className="mb-4 text-2xl font-bold text-gray-800">
                    Шинээр бүртгэгдсэн сургуулиуд
                  </h3>

                  <div className="space-y-4">
                    {newSchools.map((item) => (
                      <div key={item.id} className="rounded-2xl bg-gray-50 p-4 shadow-sm">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                              🏫
                            </div>
                            <p className="font-semibold text-gray-800">{item.name}</p>
                          </div>

                          <span className="text-sm text-gray-500">{item.date}</span>
                        </div>

                        <div className="h-2.5 w-full rounded-full bg-gray-200">
                          <div
                            className="h-2.5 rounded-full bg-yellow-400"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="col-span-12 xl:col-span-4">
                <div className="rounded-[24px] bg-white p-5 shadow-lg">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-gray-800">
                      Сургуулийн тайлан
                    </h3>
                    <button className="text-xl text-gray-500">⋯</button>
                  </div>

                  <select className="mb-4 h-11 w-full rounded-xl border border-gray-300 px-3 text-sm outline-none">
                    <option>Сүүлийн 30 хоног</option>
                    <option>Сүүлийн 7 хоног</option>
                    <option>Сүүлийн 90 хоног</option>
                  </select>

                  <div className="rounded-2xl bg-gradient-to-b from-blue-50 to-white p-4">
                    <div className="flex h-40 items-end justify-between gap-2">
                      <div className="w-8 rounded-t bg-blue-300" style={{ height: "45%" }} />
                      <div className="w-8 rounded-t bg-blue-400" style={{ height: "55%" }} />
                      <div className="w-8 rounded-t bg-blue-500" style={{ height: "70%" }} />
                      <div className="w-8 rounded-t bg-blue-400" style={{ height: "50%" }} />
                      <div className="w-8 rounded-t bg-blue-500" style={{ height: "80%" }} />
                      <div className="w-8 rounded-t bg-blue-600" style={{ height: "88%" }} />
                    </div>
                  </div>

                  <button
                    onClick={() => navigate("/team1/report")}
                    className="mt-6 w-full rounded-full bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700"
                  >
                    Дэлгэрэнгүй тайлан харах
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> 
    </div>
  );
};

export default SchoolAdminPage;