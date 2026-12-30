import type { ListItem } from "./api";
import { Dots } from "./ui";

interface Props {
  monitors: ListItem[] | undefined;
  error: string;
  selectedId: number | null;
  onAdd: () => void;
}

export default function List({ monitors, error, selectedId, onAdd }: Props) {
  return (
    <aside>
      <header>
        <h2>Monitors</h2>
        <button className="primary" onClick={onAdd}>Add</button>
      </header>

      {error && <p className="error">{error}</p>}
      {!monitors && !error && <p className="muted">Loading…</p>}
      {monitors?.length === 0 && <p className="muted">No monitors yet. Add your first one.</p>}

      {monitors?.map((m) => (
        <a
          key={m.id}
          className={`row ${m.id === selectedId ? "selected" : ""}`}
          aria-current={m.id === selectedId}
          href={`#/monitors/${m.id}`}
        >
          <span className="row-top">
            <strong>{m.name}</strong>
            <Dots checks={m.lastChecks} paused={!m.isActive} />
          </span>
          <bdi dir="ltr" className="muted url">{m.url}</bdi>
        </a>
      ))}
    </aside>
  );
}
