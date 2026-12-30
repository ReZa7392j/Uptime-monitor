import { useState, type FormEvent } from "react";
import type { MonitorInput } from "./api";

const EMPTY: MonitorInput = {
  name: "",
  url: "",
  method: "GET",
  intervalSeconds: 60,
  timeoutMs: 5000,
  expectedStatus: null,
  isActive: true,
};

interface Props {
  initial?: MonitorInput;
  submitLabel: string;
  onSubmit: (values: MonitorInput) => Promise<void>;
  onCancel: () => void;
}

export default function MonitorForm({ initial = EMPTY, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<MonitorInput>(() => ({
    name: initial.name,
    url: initial.url,
    method: initial.method,
    intervalSeconds: initial.intervalSeconds,
    timeoutMs: initial.timeoutMs,
    expectedStatus: initial.expectedStatus,
    isActive: initial.isActive,
  }));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof MonitorInput>(key: K, value: MonitorInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>
        Name
        <input required maxLength={100} value={values.name} onChange={(e) => set("name", e.target.value)} />
      </label>
      <label>
        URL
        <input required type="url" dir="ltr" placeholder="https://example.com" value={values.url}
          onChange={(e) => set("url", e.target.value)} />
      </label>
      <label>
        Method
        <select value={values.method} onChange={(e) => set("method", e.target.value as "GET" | "HEAD")}>
          <option>GET</option>
          <option>HEAD</option>
        </select>
      </label>
      <label>
        Interval (seconds)
        <input required type="number" min={10} max={86400} value={values.intervalSeconds}
          onChange={(e) => set("intervalSeconds", Number(e.target.value))} />
      </label>
      <label>
        Timeout (ms)
        <input required type="number" min={500} max={30000} value={values.timeoutMs}
          onChange={(e) => set("timeoutMs", Number(e.target.value))} />
      </label>
      <label>
        Expected status (optional)
        <input type="number" min={100} max={599} placeholder="2xx / 3xx" value={values.expectedStatus ?? ""}
          onChange={(e) => set("expectedStatus", e.target.value ? Number(e.target.value) : null)} />
      </label>

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={saving}>{submitLabel}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
