import { useState } from "react";
import type { Check } from "./api";
import { formatTime } from "./ui";

const fmt = (n: number) => n.toLocaleString("en-US");

// سقف محور عمودی رو به یه عدد رند گرد می‌کنه
function niceMax(value: number) {
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((f) => f * step).find((n) => n >= value)!;
}

// محور افقی: ۱۰ چک آخر (چپ قدیمی، راست جدید). محور عمودی: زمان پاسخ
export default function Chart({ checks }: { checks: Check[] }) {
  const [hoverId, setHoverId] = useState<number>();
  const items = checks.slice(0, 10).reverse();
  const ok = items.filter((c) => c.isUp);
  const max = niceMax(Math.max(10, ...ok.map((c) => c.responseTimeMs)));
  const avg = ok.length ? Math.round(ok.reduce((sum, c) => sum + c.responseTimeMs, 0) / ok.length) : null;
  const shown = items.find((c) => c.id === hoverId) ?? items.at(-1);

  if (!shown) return <div className="box muted">No checks yet.</div>;

  return (
    <figure className="box chart">
      <figcaption>
        <strong>Response time</strong>
        <span className="muted">avg: {avg === null ? "-" : `${fmt(avg)} ms`}</span>
      </figcaption>

      <p className="readout">
        <span className={shown.isUp ? "good" : "error"}>{shown.isUp ? "up" : "down"}</span>
        {shown.isUp ? ` ${fmt(shown.responseTimeMs)} ms` : <bdi dir="ltr"> {shown.error} </bdi>}
        <span className="muted"> {formatTime(shown.checkedAt)}</span>
      </p>

      <div className="plot" dir="ltr">
        <div className="y-axis">
          <span>{fmt(max)}</span>
          <span>{fmt(max / 2)}</span>
          <span>{fmt(0)}</span>
        </div>
        <div className="bars" onMouseLeave={() => setHoverId(undefined)}>
          {avg !== null && <div className="avg" style={{ bottom: `${(avg / max) * 100}%` }} />}
          {items.map((c) => (
            <button
              key={c.id}
              className={`slot ${c.isUp ? "up" : "down"}`}
              aria-label={`${c.isUp ? `up, ${c.responseTimeMs} ms` : "down"}, ${formatTime(c.checkedAt)}`}
              onMouseEnter={() => setHoverId(c.id)}
              onFocus={() => setHoverId(c.id)}
            >
              {c.isUp ? <i style={{ height: `${(c.responseTimeMs / max) * 100}%` }} /> : <i>✕</i>}
            </button>
          ))}
        </div>
      </div>
    </figure>
  );
}
