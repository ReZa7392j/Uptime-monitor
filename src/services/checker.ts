import type { Monitor } from "../generated/prisma/client.js";

export interface CheckResult {
  isUp: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  error: string | null;
}

export async function checkUrl(monitor: Omit<Monitor, "createdAt" | "updatedAt">): Promise<CheckResult> {
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);

  try {
    const res = await fetch(monitor.url, {
      method: monitor.method,
      signal: AbortSignal.timeout(monitor.timeoutMs),
      // اگر خود 301/302 رو انتظار داریم، ریدایرکت رو دنبال نکن
      redirect: monitor.expectedStatus && monitor.expectedStatus >= 300 && monitor.expectedStatus < 400
        ? "manual"
        : "follow",
      headers: { "user-agent": "uptime-monitor/1.0", "cache-control": "no-cache" },
    });
    const responseTimeMs = elapsed();
    // بدنه‌ی پاسخ لازم نیست
    await res.body?.cancel().catch(() => {});

    const isUp = monitor.expectedStatus
      ? res.status === monitor.expectedStatus
      : res.status >= 200 && res.status < 400;

    return {
      isUp,
      statusCode: res.status,
      responseTimeMs,
      error: isUp ? null : `Unexpected status code ${res.status}`,
    };
  } catch (err) {
    return {
      isUp: false,
      statusCode: null,
      responseTimeMs: elapsed(),
      error: describeError(err, monitor.timeoutMs).slice(0, 500),
    };
  }
}

function describeError(err: unknown, timeoutMs: number): string {
  if (!(err instanceof Error)) return String(err);
  if (err.name === "TimeoutError") return `Timeout after ${timeoutMs}ms`;
  // fetch دلیل اصلی (DNS، connection refused و ...) رو توی cause می‌ذاره
  const cause = err.cause as { code?: string; message?: string } | undefined;
  return cause?.code ?? cause?.message ?? err.message;
}
