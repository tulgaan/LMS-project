import { useContext, useState } from "react";
import { UserContext } from "../../contexts/UserContext";
import { questionLevelsApi } from "../api/endpoints.js";
import { useApi, useMutation } from "../hooks/useApi.js";
import { canEdit, isAdmin, canManageSettings } from "../components/Team5Layout.jsx";
import {
  PageHeader, Card, Button, Modal, Input, Table,
  ConfirmModal, LoadingScreen, ErrorAlert, Badge, AccessDenied,
} from "../components/ui/index.jsx";

function LevelForm({ initial = {}, onSubmit, loading }) {
  const [name,     setName]     = useState(initial.name     || "");
  const [priority, setPriority] = useState(initial.priority ?? "");

  const submit = (e) => {
    e.preventDefault();
    onSubmit({ name, priority: Number(priority) });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Input label="Түвшний нэр" value={name} onChange={(e) => setName(e.target.value)}
        placeholder="Жишээ: Сэргээн санах" required />
      <Input label="Эрэмбэ" type="number" value={priority}
        onChange={(e) => setPriority(e.target.value)} placeholder="1, 2, 3..." />
      <div className="flex justify-end pt-2">
        <Button type="submit" loading={loading}>Хадгалах</Button>
      </div>
    </form>
  );
}

export default function QuestionLevelsPage() {
  const { user } = useContext(UserContext);
  if (!canManageSettings(user)) return <AccessDenied />;

  const { data, loading, error, refetch } = useApi(questionLevelsApi.list);
  const [createOpen, setCreateOpen] = useState(false);
  const [editItem,   setEditItem]   = useState(null);
  const [deleteItem, setDeleteItem] = useState(null);

  const { mutate: createFn, loading: creating } = useMutation(questionLevelsApi.create);
  const { mutate: updateFn, loading: updating } = useMutation((id, b) => questionLevelsApi.update(id, b));
  const { mutate: deleteFn, loading: deleting } = useMutation(questionLevelsApi.delete);

  const doCreate = async (b) => { await createFn(b); setCreateOpen(false); refetch(); };
  const doUpdate = async (b) => { await updateFn(editItem.id, b); setEditItem(null); refetch(); };
  const doDelete = async ()  => { await deleteFn(deleteItem.id); setDeleteItem(null); refetch(); };

  const tableData = (data || []).map((l, i) => ({ ...l, _i: i + 1 }));

  const columns = [
    { key: "_i",      label: "№",       width: 50 },
    { key: "name",    label: "Нэр" },
    { key: "priority",label: "Эрэмбэ",  width: 90,
      render: (v) => <Badge color="purple">{v}</Badge> },
    { key: "_act",    label: "Үйлдэл",  width: 160,
      render: (_, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost"
            onClick={(e) => { e.stopPropagation(); setEditItem(row); }}>Засах</Button>
          {canEdit(user) && (
            <Button size="sm" variant="ghost"
              onClick={(e) => { e.stopPropagation(); setDeleteItem(row); }}>Устгах</Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Асуултын түвшин"
        subtitle="Хүндрэлийн бүх түвшингүүдийг удирдана"
        breadcrumbs={[{ label: "Нүүр", to: "/team5" }, { label: "Асуултын түвшин" }]}
        actions={<Button onClick={() => setCreateOpen(true)}>+ Түвшин нэмэх</Button>}
      />
      {loading && <LoadingScreen />}
      {error   && <ErrorAlert message={error} onRetry={refetch} />}
      {!loading && !error && (
        <Card>
          <Table columns={columns} data={tableData} emptyText="Асуултын түвшин байхгүй" />
        </Card>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Шинэ түвшин нэмэх">
        <LevelForm onSubmit={doCreate} loading={creating} />
      </Modal>
      <Modal open={!!editItem} onClose={() => setEditItem(null)} title="Түвшин засах">
        {editItem && <LevelForm initial={editItem} onSubmit={doUpdate} loading={updating} />}
      </Modal>
      <ConfirmModal open={!!deleteItem} onClose={() => setDeleteItem(null)}
        onConfirm={doDelete} loading={deleting}
        title="Түвшин устгах"
        message={`"${deleteItem?.name}" түвшинг устгахдаа итгэлтэй байна уу?`} />
    </div>
  );
}
