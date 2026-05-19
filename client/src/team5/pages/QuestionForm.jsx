import { useState } from "react";
import { questionTypesApi, questionLevelsApi, lessonsApi } from "../api/endpoints.js";
import { useApi } from "../hooks/useApi.js";
import { Input, Textarea, Select, Button, Card, Badge } from "../components/ui/index.jsx";

//  Answer builders 
function ChoiceBuilder({ options, answer, onChange }) {
  const initOpts = options?.length
    ? options.map((o) => ({ text: o, correct: Array.isArray(answer) ? answer.includes(o) : answer === o }))
    : [{ text: "", correct: false }, { text: "", correct: false }];

  const [opts, setOpts] = useState(initOpts);

  const sync = (next) => {
    setOpts(next);
    onChange({
      options: next.map((o) => o.text),
      answer:  next.filter((o) => o.correct).map((o) => o.text),
    });
  };

  const upd = (i, field, val) => sync(opts.map((o, idx) => idx === i ? { ...o, [field]: val } : o));

  return (
    <div className="space-y-2">
      {opts.map((opt, i) => (
        <div key={i} className="flex items-center gap-2">
          <input type="checkbox" checked={opt.correct}
            onChange={(e) => upd(i, "correct", e.target.checked)}
            className="accent-blue-600 w-4 h-4 shrink-0"
            title="Зөв хариулт" />
          <Input className="flex-1" value={opt.text}
            onChange={(e) => upd(i, "text", e.target.value)}
            placeholder={`Сонголт ${i + 1}`} />
          {opts.length > 2 && (
            <button onClick={() => sync(opts.filter((_, j) => j !== i))}
              className="text-gray-400 hover:text-red-500 text-lg px-1">×</button>
          )}
        </div>
      ))}
      <Button size="sm" variant="secondary"
        onClick={() => sync([...opts, { text: "", correct: false }])}>
        + Сонголт нэмэх
      </Button>
      <p className="text-xs text-gray-400">Checkbox тэмдэглэсэн = зөв хариулт</p>
    </div>
  );
}

function MatchBuilder({ pairs, onChange }) {
  const init = pairs?.length ? pairs : [{ left: "", right: "" }];
  const [items, setItems] = useState(init);

  const sync = (next) => {
    setItems(next);
    onChange({ options: next.map((p) => p.left), answer: next.map((p) => p.right) });
  };

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-gray-500 px-1">
        <span>Зүүн тал</span><span>Баруун тал (хариулт)</span>
      </div>
      {items.map((p, i) => (
        <div key={i} className="grid grid-cols-2 gap-2">
          <Input value={p.left}  onChange={(e) => sync(items.map((x, j) => j===i?{...x,left:e.target.value}:x))}  placeholder="Зүүн" />
          <Input value={p.right} onChange={(e) => sync(items.map((x, j) => j===i?{...x,right:e.target.value}:x))} placeholder="Баруун (хариулт)" />
        </div>
      ))}
      <Button size="sm" variant="secondary"
        onClick={() => sync([...items, { left: "", right: "" }])}>+ Хос нэмэх</Button>
    </div>
  );
}

function FillBuilder({ blanks, onChange }) {
  const [items, setItems] = useState(blanks?.length ? blanks : [""]);
  const sync = (next) => { setItems(next); onChange({ options: [], answer: next }); };
  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-500">Асуулт дотор _______ гэж бичиж нөхөх газрыг тэмдэглэнэ.</p>
      {items.map((v, i) => (
        <Input key={i} value={v}
          onChange={(e) => { const n=[...items]; n[i]=e.target.value; sync(n); }}
          placeholder={`${i+1}-р хоосон зайн хариулт`} />
      ))}
      <Button size="sm" variant="secondary" onClick={() => sync([...items, ""])}>+ Нэмэх</Button>
    </div>
  );
}

function WrittenBuilder({ answer, onChange }) {
  return (
    <Textarea label="Загвар хариулт (заавал биш)"
      value={typeof answer === "string" ? answer : ""}
      onChange={(e) => onChange({ options: [], answer: e.target.value })}
      placeholder="Оюутны хариулттай харьцуулах загвар хариулт..." rows={4} />
  );
}

//  Main form 
export default function QuestionForm({ courseId, initial = {}, onSubmit, loading: saving }) {
  const { data: types   } = useApi(questionTypesApi.list);
  const { data: levels  } = useApi(questionLevelsApi.list);
  const { data: lessons } = useApi(() => lessonsApi.list(courseId), [courseId]);

  const [question,    setQuestion]    = useState(initial.question   || "");
  const [typeId,      setTypeId]      = useState(initial.type_id    || "");
  const [levelId,     setLevelId]     = useState(initial.level_id   || "");
  const [lessonId,    setLessonId]    = useState(initial.lesson_id  || "");
  const [answerData,  setAnswerData]  = useState({
    options: Array.isArray(initial.option) ? initial.option : [],
    answer:  initial.answer ?? [],
  });

  const selectedType = (types || []).find((t) => String(t.id) === String(typeId));
  const tn = selectedType?.name?.toLowerCase() || "";
  const isChoice  = tn.includes("сонгох");
  const isMatch   = tn.includes("харгалзуулах");
  const isFill    = tn.includes("нөхөх");
  const isWritten = tn.includes("бичих");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      question,
      type_id:   typeId   ? Number(typeId)   : undefined,
      level_id:  levelId  ? Number(levelId)  : undefined,
      lesson_id: lessonId ? Number(lessonId) : undefined,
      course_id: Number(courseId),
      option:    answerData.options,
      answer:    answerData.answer,
    });
  };

  const typeOpts   = (types   || []).map((t) => ({ value: t.id, label: t.name }));
  const levelOpts  = (levels  || []).map((l) => ({ value: l.id, label: l.name }));
  const lessonOpts = (lessons || []).map((l) => ({ value: l.id, label: l.name }));

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Textarea label="Асуултын текст" value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Асуулт бичнэ үү..." rows={4} required />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Select label="Асуултын төрөл" value={typeId}
          onChange={(e) => setTypeId(e.target.value)}
          options={typeOpts} placeholder="Сонгоно уу" required />
        <Select label="Хүндрэлийн түвшин" value={levelId}
          onChange={(e) => setLevelId(e.target.value)}
          options={levelOpts} placeholder="Сонгоно уу" required />
        <Select label="Хичээлийн сэдэв" value={lessonId}
          onChange={(e) => setLessonId(e.target.value)}
          options={lessonOpts} placeholder="Заавал биш" />
      </div>

      {typeId && (
        <Card className="bg-blue-50 border border-blue-100">
          <div className="text-sm font-semibold text-blue-700 mb-3">
            Хариулт — <Badge color="blue">{selectedType?.name}</Badge>
          </div>
          {isChoice  && <ChoiceBuilder
            options={answerData.options}
            answer={answerData.answer}
            onChange={setAnswerData} />}
          {isMatch   && <MatchBuilder
            pairs={(answerData.options||[]).map((o,i)=>({left:o,right:Array.isArray(answerData.answer)?answerData.answer[i]||"":""}))}
            onChange={setAnswerData} />}
          {isFill    && <FillBuilder
            blanks={Array.isArray(answerData.answer)?answerData.answer:[answerData.answer].filter(Boolean)}
            onChange={setAnswerData} />}
          {isWritten && <WrittenBuilder answer={answerData.answer} onChange={setAnswerData} />}
          {!isChoice && !isMatch && !isFill && !isWritten && (
            <p className="text-xs text-gray-400">Энэ төрлийн хариултыг дараа тохируулна уу.</p>
          )}
        </Card>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={saving}>Хадгалах</Button>
      </div>
    </form>
  );
}
