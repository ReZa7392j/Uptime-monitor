import { useCallback, useEffect, useState } from "react";

export interface Check {
  id: number;
  isUp: boolean;
  statusCode: number | null;
  responseTimeMs: number;
  error: string | null;
  checkedAt: string;
}

export interface MonitorInput {
  name: string;
  url: string;
  method: "GET" | "HEAD";
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatus: number | null;
  isActive: boolean;
}

export type Status = "up" | "down" | "unknown" | "paused";

export interface Monitor extends MonitorInput {
  id: number;
  status: Status;
}

export type ListItem = Monitor & { lastChecks: Check[] };

export interface Stats {
  totalChecks: number;
  downChecks: number;
  uptimePercent: number | null;
  responseTimeMs: { avg: number | null; min: number | null; max: number | null; p95: number | null };
}

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return undefined as T;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fields = Object.entries(data?.details?.fieldErrors ?? {}).map(([k, v]) => `${k}: ${v}`);
    throw new Error(fields.join(", ") || data?.error || `Server error (${res.status})`);
  }
  return data as T;
}

// داده رو می‌گیره و هر ۵ ثانیه تازه می‌کنه
export function useData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let cancelled = false;
    let timer: number;

    async function load() {
      try {
        const result = await api<T>(path);
        if (cancelled) return;
        setData(result);
        setError("");
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
      if (!cancelled) timer = window.setTimeout(load, 5000);
    }

    void load();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [path, version]);

  return { data, error, reload };
}
