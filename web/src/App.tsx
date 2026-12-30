import { useEffect, useState } from "react";
import { api, useData, type ListItem } from "./api";
import Detail from "./Detail";
import List from "./List";
import Modal from "./Modal";
import MonitorForm from "./MonitorForm";

// مسیریابی ساده با hash، بدون react-router
export default function App() {
  const [hash, setHash] = useState(location.hash);
  const list = useData<ListItem[]>("/monitors");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const onChange = () => setHash(location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  const id = Number(hash.match(/^#\/monitors\/(\d+)$/)?.[1]) || null;

  return (
    <div className={`layout ${id !== null ? "open" : ""}`}>
      <List monitors={list.data} error={list.error} selectedId={id} onAdd={() => setAdding(true)} />
      <main>
        {id !== null ? (
          <Detail key={id} id={id} onChange={list.reload} />
        ) : (
          <p className="empty">Select a monitor from the list.</p>
        )}
      </main>

      {adding && (
        <Modal title="New monitor" onClose={() => setAdding(false)}>
          <MonitorForm
            submitLabel="Add monitor"
            onCancel={() => setAdding(false)}
            onSubmit={async (values) => {
              const created = await api<{ id: number }>("/monitors", "POST", values);
              setAdding(false);
              list.reload();
              location.hash = `#/monitors/${created.id}`;
            }}
          />
        </Modal>
      )}
    </div>
  );
}
