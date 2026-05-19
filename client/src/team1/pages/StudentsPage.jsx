import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const students = [
  {
    id: 1,
    code: "B231940036",
    name: "Санчирмаа",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.ITM294",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "100 кр",
    phone: "88888888, 99999999",
    email: "sanchirmaa@example.com",
  },
  {
    id: 2,
    code: "B231940039",
    name: "Энхцэцэг",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.ITM294",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "100 кр",
    phone: "88112233, 99112233",
    email: "enkhtsetseg@example.com",
  },
  {
    id: 3,
    code: "B231940033",
    name: "Золзаяа",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.ITM301",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "102 кр",
    phone: "88776655, 99776655",
    email: "zolzayaa@example.com",
  },
  {
    id: 4,
    code: "B231940107",
    name: "Номин",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.ITM301",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "98 кр",
    phone: "88110022, 99110022",
    email: "nomin@example.com",
  },
  {
    id: 5,
    code: "B231930019",
    name: "Болормаа",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.IT43",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "95 кр",
    phone: "88000011, 99000011",
    email: "bolormaa@example.com",
  },
  {
    id: 6,
    code: "B231930021",
    name: "Тэмүүлэн",
    group: "Ганзиг",
    school: "МХТС",
    course: "F.IT43",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "97 кр",
    phone: "88334455, 99334455",
    email: "temuulen@example.com",
  },
];

const tabs = ["Бүгд", "F.ITM294", "F.ITM301", "F.IT43"];

const StudentsPage = () => {
  const [selectedTab, setSelectedTab] = useState("Бүгд");

  const filteredStudents = useMemo(() => {
    if (selectedTab === "Бүгд") return students;
    return students.filter((student) => student.course === selectedTab);
  }, [selectedTab]);

  const countText =
    selectedTab === "Бүгд"
      ? `Нийт ${students.length} оюутан байна.`
      : `${selectedTab} хичээлд ${filteredStudents.length} оюутан байна.`;

  return (
    <div className="max-w-[1000px]">
      <div className="mb-6">
        <h2 className="text-[28px] font-bold text-slate-900 mb-2">
          Оюутанууд
        </h2>

        <div className="flex items-center justify-between border-b border-slate-300 pb-2 text-sm text-slate-600 gap-4">
          <div className="flex gap-6 flex-wrap">
            {tabs.map((tab) => {
              const isActive = selectedTab === tab;

              return (
                <button
                  key={tab}
                  onClick={() => setSelectedTab(tab)}
                  className={`pb-1 transition ${
                    isActive
                      ? "font-semibold text-black border-b-2 border-black"
                      : "text-slate-600 hover:text-black"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="whitespace-nowrap">{countText}</div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredStudents.map((student) => (
          <div
            key={student.id}
            className="bg-white rounded-[16px] border border-slate-300 shadow-sm px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border-2 border-blue-400 flex items-center justify-center text-blue-500 text-lg">
                👤
              </div>

              <div className="text-sm text-slate-800">
                <span className="font-medium">{student.code}</span>
                <span className="text-blue-600">/{student.name}</span>
                <span>/{student.group}/{student.school}</span>
              </div>
            </div>

            <Link
              to={`/team1/students/${student.id}`}
              className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-4 py-2 rounded-full shadow"
            >
              Холбогдох
            </Link>
          </div>
        ))}
      </div>

      {filteredStudents.length === 0 && (
        <div className="mt-6 text-slate-500 text-sm">
          Энэ хичээлд харагдах оюутан алга.
        </div>
      )}
    </div>
  );
};

export default StudentsPage;