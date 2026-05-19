import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";
import { questionsApi, questionTypesApi, questionLevelsApi } from "../api/endpoints.js";
import { useApi } from "../hooks/useApi.js";
import {
  getUserRole, canCreateQuestion, canEdit, canAnswer, canManageSettings
} from "../components/Team5Layout.jsx";
import {
  PageHeader, Card, Button, Badge, Table,
  LoadingScreen, ErrorAlert, EmptyState, Select,
} from "../components/ui/index.jsx";

const TYPE_COLORS  = ["blue","green","yellow","purple","orange","gray"];
const LEVEL_COLORS = ["green","yellow","red","purple"];

//  Харгалзуулах асуулт — оюутны хариулах UI 
function MatchQuizInput({ q, userAns, submitted, onAnswer }) {
  const options = Array.isArray(q.option) ? q.option : [];
  const correct = Array.isArray(q.answer) ? q.answer : [];
  const current = userAns || {};

  // Баруун талын утгуудыг холих (dropdown-д харуулах)
  const rightValues = [...correct].sort();

  const isAllCorrect = submitted &&
    options.every((_, i) => current[i]?.toString() === correct[i]?.toString());

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-gray-500 px-1">
        <span>Зүүн тал</span>
        <span>Баруун талаас сонгоно уу</span>
      </div>
      {options.map((leftItem, i) => {
        const selected    = current[i] || "";
        const isCorrectRow = submitted && selected === correct[i];
        const isWrongRow   = submitted && selected && selected !== correct[i];

        return (
          <div key={i} className="grid grid-cols-2 gap-2 items-center">
            {/* Зүүн тал — тогтмол текст */}
            <div className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg text-sm text-blue-700">
              {leftItem}
            </div>
            {/* Баруун тал — dropdown */}
            <div className="relative">
              <select
                disabled={submitted}
                value={selected}
                onChange={(e) => {
                  const next = { ...current, [i]: e.target.value };
                  onAnswer(next);
                }}
                className={`w-full border rounded-lg px-3 py-2 text-sm outline-none appearance-none bg-white transition-colors
                  ${isCorrectRow ? "border-green-400 bg-green-50 text-green-700"
                    : isWrongRow  ? "border-red-400 bg-red-50 text-red-700"
                    : "border-gray-300 focus:border-blue-500 text-gray-700"}`}
              >
                <option value="">— Сонгоно уу —</option>
                {rightValues.map((rv, ri) => (
                  <option key={ri} value={rv}>{rv}</option>
                ))}
              </select>
              {submitted && (
                <span className="absolute right-8 top-1/2 -translate-y-1/2 text-sm">
                  {isCorrectRow ? "✅" : isWrongRow ? "❌" : ""}
                </span>
              )}
            </div>
            {/* Submit болсон үед зөв хариулт харуул */}
            {submitted && isWrongRow && (
              <div className="col-span-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1">
                ✓ Зөв хариулт: <strong>{correct[i]}</strong>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Оюутны хариулах дэлгэц 
function StudentQuizView({ questions }) {
  const [answers,   setAnswers]   = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Асуулт бүрийн оноо тооцоолох
  const getQuestionScore = (q) => {
    const tn      = q.type?.name?.toLowerCase() || "";
    const userAns = answers[q.id];
    const point   = q.level?.priority || 1;

    if (tn.includes("харгалзуулах")) {
      const options = Array.isArray(q.option)  ? q.option  : [];
      const correct = Array.isArray(q.answer) ? q.answer : [];
      const current = userAns || {};
      const allOk   = options.every((_, i) => current[i]?.toString() === correct[i]?.toString());
      return allOk ? point : 0;
    }
    const correct = Array.isArray(q.answer) ? q.answer : [q.answer];
    const isOk    = userAns && correct.some((c) => c?.toString() === userAns?.toString());
    return isOk ? point : 0;
  };

  const totalScore   = submitted ? questions.reduce((acc, q) => acc + getQuestionScore(q), 0) : 0;
  const maxScore     = questions.reduce((acc, q) => acc + (q.level?.priority || 1), 0);
  const correctCount = submitted ? questions.filter((q) => getQuestionScore(q) > 0).length : 0;

  return (
    <div className="space-y-4">
      {/* Дээд мөр */}
      {!submitted ? (
        <div className="flex justify-end">
          <Button onClick={() => setSubmitted(true)} variant="success">
             Хариулах оролдлогыг дуусгах
          </Button>
        </div>
      ) : (
        <div className="flex gap-3 justify-end flex-wrap">
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 text-sm font-medium text-blue-700">
            Зөв: {correctCount} / {questions.length}
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2 text-sm font-medium text-green-700">
            Нийт оноо: {totalScore} / {maxScore}
          </div>
        </div>
      )}

      {/* Асуулт тус бүр */}
      {questions.map((q, qi) => {
        const tn      = q.type?.name?.toLowerCase() || "";
        const options = Array.isArray(q.option) ? q.option : [];
        const correct = Array.isArray(q.answer) ? q.answer : [q.answer];
        const userAns = answers[q.id];
        const score   = submitted ? getQuestionScore(q) : q.level?.priority || 1;
        const isMatch = tn.includes("харгалзуулах");
        const isFill  = tn.includes("нөхөх") || tn.includes("бичих");

        return (
          <div key={q.id} className="bg-white rounded-2xl p-5 shadow-sm">
            {/* Мета мэдээлэл */}
            <div className="flex justify-between items-start mb-1">
              <span className="text-xs text-gray-400">{q.type?.name} · {q.level?.name}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full
                ${submitted ? (score > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600") : "bg-gray-100 text-gray-600"}`}>
                {submitted ? `${score} оноо` : `${score} оноо`}
              </span>
            </div>

            {/* Асуултын текст */}
            <p className="font-semibold text-gray-800 text-sm leading-relaxed mb-4">
              {qi + 1}. {q.question}
            </p>

            {/*  Харгалзуулах  */}
            {isMatch && (
              <MatchQuizInput
                q={q}
                userAns={userAns}
                submitted={submitted}
                onAnswer={(val) => setAnswers((a) => ({ ...a, [q.id]: val }))}
              />
            )}

            {/*  Нөхөх / Бичих  */}
            {!isMatch && isFill && (
              <input
                type="text"
                disabled={submitted}
                value={userAns || ""}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                className={`w-full border rounded-lg px-3 py-2 text-sm outline-none
                  ${submitted
                    ? correct.some((c) => c?.toLowerCase() === userAns?.toLowerCase())
                      ? "border-green-400 bg-green-50"
                      : "border-red-300 bg-red-50"
                    : "border-gray-300 focus:border-blue-500"}`}
                placeholder="Хариултаа бичнэ үү..."
              />
            )}

            {/*  Сонгох / Үнэн/Худал  */}
            {!isMatch && !isFill && (
              <div className="space-y-2">
                {options.map((opt, oi) => {
                  const isThisCorrect = correct.some((c) => c?.toString() === opt?.toString());
                  const isSelected    = userAns?.toString() === opt?.toString();
                  let bg = "border-gray-200";
                  if (submitted) {
                    if (isThisCorrect) bg = "bg-green-50 border-green-400";
                    else if (isSelected) bg = "bg-red-50 border-red-400";
                  } else if (isSelected) {
                    bg = "bg-blue-50 border-blue-400";
                  }
                  return (
                    <label key={oi}
                      className={`flex items-center gap-3 cursor-pointer rounded-xl px-3 py-2.5 border transition-colors ${bg}`}>
                      <input type="radio" name={`q${q.id}`} disabled={submitted}
                        checked={isSelected}
                        onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                        className="accent-blue-600" />
                      <span className={`text-sm flex-1
                        ${submitted && isThisCorrect ? "font-semibold text-green-700"
                          : submitted && isSelected  ? "font-semibold text-red-600"
                          : "text-gray-700"}`}>
                        {opt}
                      </span>
                      {submitted && isThisCorrect && <span className="text-green-500 text-sm">✓</span>}
                    </label>
                  );
                })}
              </div>
            )}

            {/* Submit болсны дараа нөхөх/бичих зөв хариулт харуул */}
            {submitted && isFill && !correct.some((c) => c?.toLowerCase() === userAns?.toLowerCase()) && (
              <div className="mt-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-1">
                ✓ Зөв хариулт: <strong>{correct.join(", ")}</strong>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

//  Teacher/Admin жагсаалтын дэлгэц 
function TeacherListView({ questions, courseId, role, navigate, refetch, typeFilter, setTypeFilter, levelFilter, setLevelFilter, search, setSearch, typeOpts, levelOpts }) {
  const showCreate  = canCreateQuestion({ email: role === "schoolteacher" ? "schoolteacher@must.edu.mn" : "" });
  const showActions = role === "schoolteacher" || role === "admin";

  // schooladmin: зөвхөн харах
  const columns = [
    { key: "_i",    label: "№", width: 50, render: (_, __, i) => <span className="text-gray-400">{i+1}</span> },
    { key: "question", label: "Асуулт",
      render: (v) => <span className="line-clamp-2 text-gray-800">{v}</span> },
    { key: "type",  label: "Төрөл",  width: 130,
      render: (v, row) => <Badge color={TYPE_COLORS[(row.type_id||1) % TYPE_COLORS.length]}>{v?.name||"—"}</Badge> },
    { key: "level", label: "Түвшин", width: 130,
      render: (v, row) => <Badge color={LEVEL_COLORS[(row.level_id||1) % LEVEL_COLORS.length]}>{v?.name||"—"}</Badge> },
    { key: "lesson",label: "Сэдэв",  width: 130,
      render: (v) => <span className="text-xs text-gray-500">{v?.name||"—"}</span> },
    ...(showActions ? [{
      key: "_act", label: "Үйлдэл", width: 120,
      render: (_, row) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost"
            onClick={(e) => { e.stopPropagation(); navigate(`/team5/courses/${courseId}/questions/${row.id}`); }}>
            харах
          </Button>
          <Button size="sm" variant="ghost"
            onClick={(e) => { e.stopPropagation(); navigate(`/team5/courses/${courseId}/questions/${row.id}/edit`); }}>
            засах
          </Button>
        </div>
      ),
    }] : []),
  ];

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-48">
          <span className="text-gray-400 text-sm">🔍</span>
          <input className="text-sm outline-none flex-1 text-gray-700"
            placeholder="Асуулт хайх..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select options={typeOpts}  value={typeFilter}  onChange={(e) => setTypeFilter(e.target.value)}  className="min-w-40" />
        <Select options={levelOpts} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="min-w-40" />
        <Button variant="secondary" size="sm" onClick={refetch}>↺</Button>
      </div>

      <Card>
        {questions.length === 0
          ? <EmptyState title="Асуулт байхгүй"
              action={showCreate && (
                <Button onClick={() => navigate(`/team5/courses/${courseId}/questions/create`)}>
                  + Нэмэх
                </Button>
              )} />
          : <Table columns={columns} data={questions}
              onRowClick={(row) => navigate(`/team5/courses/${courseId}/questions/${row.id}`)} />
        }
      </Card>
    </>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function QuestionListPage({ courseId }) {
  const { user }   = useContext(UserContext);
  const navigate   = useNavigate();
  const role       = getUserRole(user);

  const [typeFilter,  setTypeFilter]  = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [search,      setSearch]      = useState("");

  const { data, loading, error, refetch } = useApi(
    () => questionsApi.list(courseId, {
      ...(typeFilter  ? { type_id:  typeFilter  } : {}),
      ...(levelFilter ? { level_id: levelFilter } : {}),
    }),
    [courseId, typeFilter, levelFilter]
  );

  const { data: types  } = useApi(questionTypesApi.list);
  const { data: levels } = useApi(questionLevelsApi.list);

  const all      = Array.isArray(data) ? data : [];
  const filtered = all.filter((q) =>
    !search || q.question?.toLowerCase().includes(search.toLowerCase())
  );

  const typeOpts  = [{ value: "", label: "Бүх төрөл"  }, ...(types  || []).map((t) => ({ value: t.id, label: t.name }))];
  const levelOpts = [{ value: "", label: "Бүх түвшин" }, ...(levels || []).map((l) => ({ value: l.id, label: l.name }))];

  // schooladmin: харах л эрхтэй
  const isSchoolAdmin   = role === "schooladmin";
  // schoolteacher/admin: удирдах эрхтэй
  const isTeacher       = role === "schoolteacher" || role === "admin";
  // schoolstudent: хариулах
  const isStudent       = role === "schoolstudent";

  return (
    <div>
      <PageHeader
        title="Асуултын жагсаалт"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд", to: "/team5/courses" },
          { label: `Хичээл #${courseId}` },
        ]}
        actions={
          <div className="flex gap-2 flex-wrap">
            {/* Тайлан: teacher харж болно */}
            {isTeacher && (
              <Button variant="secondary" size="sm"
                onClick={() => navigate(`/team5/courses/${courseId}/questions/report`)}>
                Тайлан
              </Button>
            )}
            {/* Оноо: teacher харж болно */}
            {isTeacher && (
              <Button variant="secondary" size="sm"
                onClick={() => navigate(`/team5/courses/${courseId}/question-points`)}>
               Оноо
              </Button>
            )}
            {/* Асуулт нэмэх: teacher л */}
            {isTeacher && (
              <Button onClick={() => navigate(`/team5/courses/${courseId}/questions/create`)}>
                + Асуулт нэмэх
              </Button>
            )}
          </div>
        }
      />

      {loading && <LoadingScreen />}
      {error   && <ErrorAlert message={error} onRetry={refetch} />}

      {!loading && !error && (
        <>
          {/* Оюутан: хариулах дэлгэц */}
          {isStudent && (
            <>
              {/* Оюутанд түвшин/төрлөөр шүүх */}
              <div className="flex flex-wrap gap-3 mb-5">
                <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-48">
                  <span className="text-gray-400 text-sm">🔍</span>
                  <input className="text-sm outline-none flex-1 text-gray-700"
                    placeholder="Асуулт хайх..."
                    value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <Select options={typeOpts}  value={typeFilter}  onChange={(e) => setTypeFilter(e.target.value)}  className="min-w-40" />
                <Select options={levelOpts} value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="min-w-40" />
              </div>
              {filtered.length === 0
                ? <EmptyState title="Асуулт байхгүй" />
                : <StudentQuizView questions={filtered} courseId={courseId} />
              }
            </>
          )}

          {/* Teacher / schooladmin / admin: жагсаалт дэлгэц */}
          {!isStudent && (
            <TeacherListView
              questions={filtered}
              courseId={courseId}
              role={role}
              navigate={navigate}
              refetch={refetch}
              typeFilter={typeFilter} setTypeFilter={setTypeFilter}
              levelFilter={levelFilter} setLevelFilter={setLevelFilter}
              search={search} setSearch={setSearch}
              typeOpts={typeOpts} levelOpts={levelOpts}
            />
          )}
        </>
      )}
    </div>
  );
}
