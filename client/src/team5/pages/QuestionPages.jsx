import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../contexts/UserContext";
import { questionsApi, questionLevelsApi, pointsApi } from "../api/endpoints.js";
import { useApi, useMutation } from "../hooks/useApi.js";
import {
  getUserRole, canEdit, canCreateQuestion, canManageSettings, isAdmin
} from "../components/Team5Layout.jsx";
import {
  PageHeader, Card, Button, Badge, Modal, Select, Input,
  Table, ConfirmModal, LoadingScreen, ErrorAlert, AccessDenied,
} from "../components/ui/index.jsx";
import QuestionForm from "./QuestionForm.jsx";

const TYPE_COLORS  = ["blue","green","yellow","purple","orange","gray"];
const LEVEL_COLORS = ["green","yellow","red","purple"];

//  QuestionCreatePage 
export function QuestionCreatePage({ courseId }) {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  // Зөвхөн teacher/admin
  if (!canCreateQuestion(user)) return <AccessDenied />;

  const { mutate, loading, error } = useMutation((body) => questionsApi.create(courseId, body));

  return (
    <div>
      <PageHeader title="Асуулт бүртгэх"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд", to: "/team5/courses" },
          { label: `Хичээл #${courseId}`, to: `/team5/courses/${courseId}/questions` },
          { label: "Шинэ асуулт" },
        ]}
      />
      {error && <ErrorAlert message={error} />}
      <Card>
        <QuestionForm courseId={courseId} loading={loading}
          onSubmit={async (body) => { await mutate(body); navigate(`/team5/courses/${courseId}/questions`); }} />
      </Card>
    </div>
  );
}

//  AnswerDisplay 
function AnswerDisplay({ q }) {
  const tn      = q.type?.name?.toLowerCase() || "";
  const options = Array.isArray(q.option) ? q.option : [];
  const answer  = q.answer;

  // Харгалзуулах:
  if (tn.includes("харгалзуулах")) {
    const rights = Array.isArray(answer) ? answer : [];
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-gray-500 px-1 mb-1">
          <span>Зүүн тал</span>
          <span>Зөв хариулт (баруун тал)</span>
        </div>
        {options.map((o, i) => (
          <div key={i} className="grid grid-cols-2 gap-2 text-sm">
            <div className="bg-blue-50 border border-blue-200 px-3 py-2 rounded-lg text-blue-700">{o}</div>
            <div className="bg-green-50 border border-green-200 px-3 py-2 rounded-lg text-green-700 font-medium">
              {rights[i] || "—"}
            </div>
          </div>
        ))}
      </div>
    );
  }

  //  Сонгох / Үнэн/Худал 
  if (tn.includes("сонгох") || tn.includes("үнэн") || options.length > 0) {
    return (
      <div className="space-y-2">
        {options.map((o, i) => {
          const ok = Array.isArray(answer) ? answer.includes(o) : answer === o;
          return (
            <div key={i} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm border
              ${ok ? "bg-green-50 border-green-300 text-green-800" : "bg-gray-50 border-gray-200 text-gray-700"}`}>
              <span>{ok ? "✅" : "⬜"}</span><span>{o}</span>
            </div>
          );
        })}
      </div>
    );
  }
  if (tn.includes("нөхөх")) {
    const blanks = Array.isArray(answer) ? answer : [answer];
    return (
      <div className="space-y-1">
        {blanks.map((b, i) => (
          <div key={i} className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm text-green-800">
            {i+1}. {b}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-sm text-green-800">
      {typeof answer === "string" ? answer : JSON.stringify(answer)}
    </div>
  );
}

//  QuestionDetailPage 
export function QuestionDetailPage({ courseId, questionId }) {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const role     = getUserRole(user);
  const editor   = canEdit(user);        // teacher/admin
  const admin    = isAdmin(user);        // admin only
  const [delOpen, setDelOpen] = useState(false);

  const { data: q, loading, error, refetch } = useApi(
    () => questionsApi.get(courseId, questionId),
    [courseId, questionId]
  );
  const { mutate: deleteFn, loading: deleting } = useMutation(
    () => questionsApi.delete(courseId, questionId)
  );

  return (
    <div>
      <PageHeader title="Асуулт харах"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд", to: "/team5/courses" },
          { label: `Хичээл #${courseId}`, to: `/team5/courses/${courseId}/questions` },
          { label: "Асуулт" },
        ]}
        actions={q && editor && (
          <div className="flex gap-2">
            <Button variant="secondary"
              onClick={() => navigate(`/team5/courses/${courseId}/questions/${questionId}/edit`)}>
              Засах
            </Button>
            {editor && (
              <Button variant="danger" onClick={() => setDelOpen(true)}>Устгах</Button>
            )}
          </div>
        )}
      />
      {loading && <LoadingScreen />}
      {error   && <ErrorAlert message={error} onRetry={refetch} />}
      {q && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <div className="text-xs text-gray-400 mb-2">Асуултын текст</div>
              <p className="text-gray-800 font-medium leading-relaxed">{q.question}</p>
            </Card>
            {q.children?.length > 0 && (
              <Card>
                <div className="text-xs text-gray-400 mb-3">Дэд асуултууд ({q.children.length})</div>
                <div className="space-y-2">
                  {q.children.map((c) => (
                    <div key={c.id} className="border border-gray-100 rounded-xl p-3 text-sm text-gray-700">{c.question}</div>
                  ))}
                </div>
              </Card>
            )}
            <Card>
              <div className="text-xs text-gray-400 mb-3">Хариулт</div>
              <AnswerDisplay q={q} />
            </Card>
          </div>
          <div className="space-y-4">
            <Card>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-gray-400">Дугаар</dt>
                  <dd className="font-bold text-gray-700 mt-0.5">#{q.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400">Төрөл</dt>
                  <dd className="mt-0.5">
                    <Badge color={TYPE_COLORS[(q.type_id||1) % TYPE_COLORS.length]}>{q.type?.name||"—"}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400">Түвшин</dt>
                  <dd className="mt-0.5">
                    <Badge color={LEVEL_COLORS[(q.level_id||1) % LEVEL_COLORS.length]}>{q.level?.name||"—"}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-400">Хичээлийн сэдэв</dt>
                  <dd className="text-gray-700">{q.lesson?.name||"—"}</dd>
                </div>
              </dl>
            </Card>
            <Button variant="secondary" className="w-full"
              onClick={() => navigate(`/team5/courses/${courseId}/questions`)}>
              ← Жагсаалт руу буцах
            </Button>
          </div>
        </div>
      )}
      <ConfirmModal open={delOpen} onClose={() => setDelOpen(false)}
        onConfirm={async () => { await deleteFn(); navigate(`/team5/courses/${courseId}/questions`); }}
        loading={deleting} title="Асуулт устгах"
        message="Энэ асуултыг устгахдаа итгэлтэй байна уу?" />
    </div>
  );
}

//  QuestionEditPage 
export function QuestionEditPage({ courseId, questionId }) {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  // schooladmin болон student орж болохгүй
  if (!canEdit(user)) return <AccessDenied />;

  const { data: q, loading, error } = useApi(
    () => questionsApi.get(courseId, questionId),
    [courseId, questionId]
  );
  const { mutate, loading: saving, error: saveErr } = useMutation(
    (body) => questionsApi.update(courseId, questionId, body)
  );

  return (
    <div>
      <PageHeader title="Асуулт засах"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд", to: "/team5/courses" },
          { label: `Хичээл #${courseId}`, to: `/team5/courses/${courseId}/questions` },
          { label: `Асуулт #${questionId}`, to: `/team5/courses/${courseId}/questions/${questionId}` },
          { label: "Засах" },
        ]}
      />
      {loading  && <LoadingScreen />}
      {error    && <ErrorAlert message={error} />}
      {saveErr  && <ErrorAlert message={saveErr} />}
      {q && (
        <Card>
          <QuestionForm courseId={courseId} initial={q} loading={saving}
            onSubmit={async (body) => {
              await mutate(body);
              navigate(`/team5/courses/${courseId}/questions/${questionId}`);
            }} />
        </Card>
      )}
    </div>
  );
}

//  QuestionReportPage 
export function QuestionReportPage({ courseId }) {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  // schooladmin болон student харж болохгүй
  if (!canManageSettings(user)) return <AccessDenied />;

  const { data: questions, loading, error, refetch } = useApi(
    () => questionsApi.list(courseId), [courseId]
  );

  const all    = Array.isArray(questions) ? questions : [];
  const total  = all.length;
  const byType = {}, byLevel = {};
  all.forEach((q) => {
    const tn = q.type?.name  || "Тодорхойгүй";
    const ln = q.level?.name || "Тодорхойгүй";
    byType[tn]  = (byType[tn]  || 0) + 1;
    byLevel[ln] = (byLevel[ln] || 0) + 1;
  });

  const TC = ["blue","green","yellow","purple","orange","gray"];
  const LC = ["green","yellow","red","purple"];

  return (
    <div>
      <PageHeader title="Асуултын тайлан & статистик"
        breadcrumbs={[
          { label: "Нүүр", to: "/team5" },
          { label: "Хичээлүүд", to: "/team5/courses" },
          { label: `Хичээл #${courseId}`, to: `/team5/courses/${courseId}/questions` },
          { label: "Тайлан" },
        ]}
        actions={
          <Button variant="secondary" onClick={() => navigate(`/team5/courses/${courseId}/questions`)}>
            ← Буцах
          </Button>
        }
      />
      {loading && <LoadingScreen />}
      {error   && <ErrorAlert message={error} onRetry={refetch} />}
      {!loading && !error && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { l:"Нийт асуулт",  v: total,                              c:"bg-blue-50 border-blue-100 text-blue-700" },
              { l:"Төрлийн тоо",  v: Object.keys(byType).length,         c:"bg-green-50 border-green-100 text-green-700" },
              { l:"Түвшний тоо",  v: Object.keys(byLevel).length,        c:"bg-purple-50 border-purple-100 text-purple-700" },
              { l:"Дундаж/төрөл", v: Object.keys(byType).length ? Math.round(total/Object.keys(byType).length) : 0, c:"bg-yellow-50 border-yellow-100 text-yellow-700" },
            ].map((s) => (
              <div key={s.l} className={`rounded-2xl border p-5 ${s.c}`}>
                <div className="text-2xl font-bold">{s.v}</div>
                <div className="text-sm font-medium mt-1 opacity-80">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <div className="font-bold text-gray-700 mb-4">Төрлөөр</div>
              <div className="space-y-3">
                {Object.entries(byType).map(([name, count], i) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <Badge color={TC[i%TC.length]}>{name}</Badge>
                      <span className="font-bold text-gray-700">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="h-2 rounded-full bg-blue-500 transition-all"
                        style={{ width: `${total ? (count/total)*100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <div className="font-bold text-gray-700 mb-4">Түвшингээр</div>
              <div className="space-y-3">
                {Object.entries(byLevel).map(([name, count], i) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm mb-1">
                      <Badge color={LC[i%LC.length]}>{name}</Badge>
                      <span className="font-bold text-gray-700">{count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div className="h-2 rounded-full bg-purple-500 transition-all"
                        style={{ width: `${total ? (count/total)*100 : 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

//  QuestionPointsPage 
function PointForm({ courseId, initial = {}, levels = [], onSubmit, loading }) {
  const [levelId, setLevelId] = useState(initial.level_id || "");
  const [point,   setPoint]   = useState(initial.point    || "");
  const submit = (e) => {
    e.preventDefault();
    onSubmit({ course_id: Number(courseId), level_id: Number(levelId), point: Number(point) });
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Select label="Хүндрэлийн түвшин" value={levelId}
        onChange={(e) => setLevelId(e.target.value)}
        options={levels.map((l) => ({ value: l.id, label: l.name }))}
        placeholder="Сонгоно уу" required />
      <Input label="Оноо" type="number" min="0" value={point}
        onChange={(e) => setPoint(e.target.value)} placeholder="Жишээ: 5" required />
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={loading}>Хадгалах</Button>
      </div>
    </form>
  );
}

export function QuestionPointsPage({ courseId }) {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  // schooladmin болон student харж болохгүй
  if (!canManageSettings(user)) return <AccessDenied />;

  const editor = canEdit(user);   // teacher л засна
  const { data: points, loading, error, refetch } = useApi(() => pointsApi.list(courseId), [courseId]);
  const { data: levels } = useApi(questionLevelsApi.list);

  const [createOpen, setCreateOpen] = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const { mutate: createFn, loading: creating } = useMutation((b) => pointsApi.create(courseId, b));
  const { mutate: updateFn, loading: updating } = useMutation((id,b) => pointsApi.update(courseId, id, b));
  const { mutate: deleteFn, loading: deleting } = useMutation((id) => pointsApi.delete(courseId, id));

  const lvName = (id) => (levels||[]).find((l) => l.id === id)?.name || "—";
  const list   = Array.isArray(points) ? points : [];

  const columns = [
    { key:"_i",       label:"№",      width:50, render:(_,__,i)=>i+1 },
    { key:"level_id", label:"Түвшин", render:(v)=><Badge color="purple">{lvName(v)}</Badge> },
    { key:"point",    label:"Оноо",   width:90, render:(v)=><Badge color="blue">{v}</Badge> },
    ...(editor ? [{
      key:"_act", label:"Үйлдэл", width:160,
      render:(_,row)=>(
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={(e)=>{e.stopPropagation();setEditItem(row);}}> Засах</Button>
          <Button size="sm" variant="ghost" onClick={(e)=>{e.stopPropagation();setDeleteItem(row);}}>Устгах</Button>
        </div>
      ),
    }] : []),
  ];

  return (
    <div>
      <PageHeader title="Асуултын оноо удирдах"
        breadcrumbs={[
          { label:"Нүүр", to:"/team5" },
          { label:"Хичээлүүд", to:"/team5/courses" },
          { label:`Хичээл #${courseId}`, to:`/team5/courses/${courseId}/questions` },
          { label:"Оноо" },
        ]}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={()=>navigate(`/team5/courses/${courseId}/questions`)}>← Буцах</Button>
            {editor && <Button onClick={()=>setCreateOpen(true)}>+ Оноо нэмэх</Button>}
          </div>
        }
      />
      {loading && <LoadingScreen />}
      {error   && <ErrorAlert message={error} onRetry={refetch} />}
      {!loading && !error && (
        <Card>
          <Table columns={columns} data={list.map((p,i)=>({...p,_i:i+1}))}
            emptyText="Оноо тохируулаагүй байна" />
        </Card>
      )}
      <Modal open={createOpen} onClose={()=>setCreateOpen(false)} title="Оноо нэмэх">
        <PointForm courseId={courseId} levels={levels||[]}
          onSubmit={async(b)=>{await createFn(b);setCreateOpen(false);refetch();}} loading={creating} />
      </Modal>
      <Modal open={!!editItem} onClose={()=>setEditItem(null)} title="Оноо засах">
        {editItem && <PointForm courseId={courseId} initial={editItem} levels={levels||[]}
          onSubmit={async(b)=>{await updateFn(editItem.id,b);setEditItem(null);refetch();}} loading={updating} />}
      </Modal>
      <ConfirmModal open={!!deleteItem} onClose={()=>setDeleteItem(null)}
        onConfirm={async()=>{await deleteFn(deleteItem.id);setDeleteItem(null);refetch();}}
        loading={deleting} title="Оноо устгах"
        message={`"${lvName(deleteItem?.level_id)}" түвшний оноог устгахдаа итгэлтэй байна уу?`} />
    </div>
  );
}
