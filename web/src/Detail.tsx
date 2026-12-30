import { useState } from "react";
import { api, useData, type Check, type Monitor, type Stats } from "./api";
import Chart from "./Chart";
import { BackIcon, EditIcon, PauseIcon, PlayIcon, TrashIcon } from "./icons";
import Modal from "./Modal";
import MonitorForm from "./MonitorForm";
import { Badge, formatTime } from "./ui";

const PERIODS = [
  ["1h", "1 hour"],
  ["24h", "24 hours"],
  ["7d", "7 days"],
  ["30d", "30 days"],
] as const;

const num = (value: number | null | undefined, unit: string) =>
  value == null ? "-" : `${value.toLocaleString("en-US")} ${unit}`;

export default function Detail({ id, onChange }: { id: number; onChange: () => void }) {
  const [period, setPeriod] = useState("24h");
  const [dialog, setDialog] = useState<"edit" | "delete" | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [actionError, setActionError] = useState("");

  const monitor = useData<Monitor>(`/monitors/${id}`);
  const stats = useData<Stats>(`/monitors/${id}/stats?period=${period}`);
  const checks = useData<Check[]>(`/monitors/${id}/checks?limit=50`);
  const m = monitor.data;

  async function run(action: () => Promise<unknown>) {
    setActionError("");
    try {
      await action();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  const toggle = () =>
    run(async () => {
      await api(`/monitors/${id}`, "PATCH", { isActive: !m!.isActive });
      monitor.reload();
      onChange();
    });

  async function remove() {
    setDeleting(true);
    try {
      await api(`/monitors/${id}`, "DELETE");
      onChange();
      location.hash = "";
    } catch (err) {
      setDeleteError((err as Error).message);
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="title">
        <a className="icon" href="#/" title="Back" aria-label="Back"><BackIcon /></a>
        {m && (
          <>
            <h1>{m.name}</h1>
            <button className="icon" onClick={toggle} title={m.isActive ? "Pause" : "Resume"}
              aria-label={m.isActive ? "Pause" : "Resume"}>
              {m.isActive ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button className="icon" onClick={() => setDialog("edit")} title="Edit" aria-label="Edit">
              <EditIcon />
            </button>
            <button className="icon danger" onClick={() => { setDeleteError(""); setDialog("delete"); }} title="Delete" aria-label="Delete"><TrashIcon /></button>
          </>
        )}
      </div>
      {monitor.error && <p className="error">{monitor.error}</p>}
      {actionError && <p className="error">{actionError}</p>}

      {m && (
        <>
          <div className="meta muted">
            <Badge status={m.status} />
            <bdi dir="ltr">{m.url}</bdi>
            {/* مقدارهای پیش‌فرض نشون داده نمی‌شن */}
            {m.method !== "GET" && <span>{m.method}</span>}
            {m.intervalSeconds !== 60 && <span>every {num(m.intervalSeconds, "s")}</span>}
            {m.timeoutMs !== 5000 && <span>timeout {num(m.timeoutMs, "ms")}</span>}
            {m.expectedStatus !== null && <span>expects {m.expectedStatus}</span>}
          </div>

          {dialog === "edit" && (
            <Modal title="Edit monitor" onClose={() => setDialog(null)}>
              <MonitorForm
                initial={m}
                submitLabel="Save changes"
                onCancel={() => setDialog(null)}
                onSubmit={async (values) => {
                  await api(`/monitors/${id}`, "PATCH", values);
                  setDialog(null);
                  monitor.reload();
                  onChange();
                }}
              />
            </Modal>
          )}

          {dialog === "delete" && (
            <Modal title="Are you sure?" onClose={() => setDialog(null)}>
              <p>Delete <strong>{m.name}</strong> and all its check history?</p>
              {deleteError && <p className="error">{deleteError}</p>}
              <div className="actions">
                <button className="delete" disabled={deleting} onClick={remove}>Delete</button>
                <button autoFocus onClick={() => setDialog(null)}>Cancel</button>
              </div>
            </Modal>
          )}

          {checks.data && <Chart checks={checks.data} />}

          <div className="actions">
            {PERIODS.map(([value, label]) => (
              <button key={value} className={period === value ? "primary" : ""} onClick={() => setPeriod(value)}>
                {label}
              </button>
            ))}
          </div>
          {stats.error && <p className="error">{stats.error}</p>}
          <dl className="box stats">
            <div><dt>Uptime</dt><dd>{num(stats.data?.uptimePercent, "%")}</dd></div>
            <div><dt>Checks</dt><dd>{num(stats.data?.totalChecks, "")}</dd></div>
            <div><dt>Failed</dt><dd>{num(stats.data?.downChecks, "")}</dd></div>
            <div><dt>Avg response</dt><dd>{num(stats.data?.responseTimeMs.avg, "ms")}</dd></div>
            <div><dt>Max response</dt><dd>{num(stats.data?.responseTimeMs.max, "ms")}</dd></div>
            <div><dt>p95</dt><dd>{num(stats.data?.responseTimeMs.p95, "ms")}</dd></div>
          </dl>

          <h2>Last 50 checks</h2>
          {checks.error && <p className="error">{checks.error}</p>}
          {checks.data?.length === 0 ? (
            <p className="muted">No checks yet.</p>
          ) : (
            <div className="box scroll">
              <table>
                <thead>
                  <tr><th>Time</th><th>Status</th><th>Code</th><th>Response</th><th>Error</th></tr>
                </thead>
                <tbody>
                  {checks.data?.map((c) => (
                    <tr key={c.id}>
                      <td>{formatTime(c.checkedAt)}</td>
                      <td><Badge status={c.isUp ? "up" : "down"} /></td>
                      <td>{c.statusCode ?? "-"}</td>
                      <td>{num(c.responseTimeMs, "ms")}</td>
                      <td><bdi dir="ltr">{c.error ?? ""}</bdi></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
