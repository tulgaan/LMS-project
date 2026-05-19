import { Link, useParams } from "react-router-dom";

const students = [
  {
    id: 1,
    code: "B231940036",
    name: "Санчирмаа",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "100 кр",
    phone: "88888888, 99999999",
  },
  {
    id: 2,
    code: "B231940039",
    name: "Энхцэцэг",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "100 кр",
    phone: "88112233, 99112233",
  },
  {
    id: 3,
    code: "B231940033",
    name: "Золзаяа",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "102 кр",
    phone: "88776655, 99776655",
  },
  {
    id: 4,
    code: "B231940107",
    name: "Номин",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "98 кр",
    phone: "88110022, 99110022",
  },
  {
    id: 5,
    code: "B231930019",
    name: "Болормаа",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "95 кр",
    phone: "88000011, 99000011",
  },
  {
    id: 6,
    code: "B231930021",
    name: "Тэмүүлэн",
    schoolName: "Мэдээлэл, холбооны технологийн сургууль",
    department: "Мэдээллийн технологийн тэнхим",
    major: "Мэдээллийн систем",
    credits: "97 кр",
    phone: "88334455, 99334455",
  },
];

const StudentInfoPage = () => {
  const { student_id } = useParams();
  const student = students.find((s) => String(s.id) === String(student_id));

  if (!student) {
    return <div>Оюутан олдсонгүй.</div>;
  }

  return (
    <div className="max-w-[1000px]">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/team1/students" className="text-3xl text-blue-600">
          ←
        </Link>
        <div className="text-sm text-blue-700 font-semibold">
          {student.name.toUpperCase()} {student.code}
        </div>
      </div>

      <div className="flex gap-8 items-start">
        <div className="w-24 h-24 rounded-full border-4 border-blue-400 flex items-center justify-center text-5xl text-blue-500 bg-white">
          👤
        </div>

        <div className="flex-1 space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Сургууль:</span>
            <div className="border rounded px-3 py-1 bg-white">
              {student.schoolName}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Салбар:</span>
            <div className="border rounded px-3 py-1 bg-white">
              {student.department}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Мэргэжил:</span>
            <div className="border rounded px-3 py-1 bg-white">
              {student.major}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Үзсэн кр:</span>
            <div className="border rounded px-3 py-1 bg-white">
              {student.credits}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Мэйл:</span>
            <div className="border rounded px-3 py-1 bg-white">
              dummy@gmail.com
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="w-24 text-slate-600">Утас:</span>
            <div className="border rounded px-3 py-1 bg-white">
              {student.phone}
            </div>
          </div>
        </div>

        <div>
          <Link
            to={`/team1/students/${student.id}/chat`}
            className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-4 py-2 rounded-full shadow"
          >
            Холбогдох
          </Link>
        </div>
      </div>
    </div>
  );
};

export default StudentInfoPage;