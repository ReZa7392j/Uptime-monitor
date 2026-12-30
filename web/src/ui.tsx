import type { Check, Status } from "./api";

const LABELS: Record<Status, string> = {
  up: "up",
  down: "down",
  unknown: "pending",
  paused: "paused",
};

export function Badge({ status }: { status: Status }) {
  return <span className={`badge ${status}`}>{LABELS[status]}</span>;
}

export const formatTime = (iso: string) => new Date(iso).toLocaleString("en-GB");

// ۵ خونه: قدیمی‌ترین سمت چپ، جدیدترین سمت راست، خونه‌ی خالی یعنی هنوز چک نشده
export function Dots({ checks, paused }: { checks: Check[]; paused: boolean }) {
  const ordered = [...checks].reverse();
  const empty = Math.max(0, 5 - ordered.length);
  const latest = checks[0];
  const label = paused ? "paused" : latest ? (latest.isUp ? "up" : "down") : "pending";

  return (
    <span className={`dots ${paused ? "paused" : ""}`} role="img" aria-label={label} title={label}>
      {Array.from({ length: empty }, (_, i) => <i key={`empty-${i}`} />)}
      {ordered.map((c) => <i key={c.id} className={c.isUp ? "up" : "down"} />)}
    </span>
  );
}
