import { prisma } from "../db.js";

const PERIODS = {
  "1h": { ms: 3_600_000, bucketSeconds: 60 },
  "24h": { ms: 86_400_000, bucketSeconds: 1800 },
  "7d": { ms: 7 * 86_400_000, bucketSeconds: 10_800 },
  "30d": { ms: 30 * 86_400_000, bucketSeconds: 43_200 },
} as const;

export type Period = keyof typeof PERIODS;

interface Summary {
  totalChecks: number;
  upChecks: number;
  avg: number | null;
  min: number | null;
  max: number | null;
  p95: number | null;
}

interface Bucket {
  time: Date;
  totalChecks: number;
  upChecks: number;
  avgResponseTimeMs: number | null;
}

const percent = (up: number, total: number) =>
  total === 0 ? null : Math.round((up / total) * 10_000) / 100;

export async function getStats(monitorId: number, period: Period) {
  const { ms, bucketSeconds } = PERIODS[period];
  const to = new Date();
  const from = new Date(to.getTime() - ms);

  // زمان پاسخ فقط از چک‌های موفق حساب می‌شه تا timeoutها آمار رو خراب نکنن
  const [summaryRows, buckets] = await Promise.all([
    prisma.$queryRaw<Summary[]>`
      SELECT COUNT(*)::int                                  AS "totalChecks",
             COUNT(*) FILTER (WHERE is_up)::int             AS "upChecks",
             ROUND(AVG(response_time_ms) FILTER (WHERE is_up))::int AS "avg",
             MIN(response_time_ms) FILTER (WHERE is_up)     AS "min",
             MAX(response_time_ms) FILTER (WHERE is_up)     AS "max",
             ROUND(percentile_cont(0.95) WITHIN GROUP (ORDER BY response_time_ms)
                   FILTER (WHERE is_up))::int               AS "p95"
      FROM checks
      WHERE monitor_id = ${monitorId} AND checked_at >= ${from}
    `,
    prisma.$queryRaw<Bucket[]>`
      SELECT date_bin(make_interval(secs => ${bucketSeconds}::int), checked_at,
                      TIMESTAMPTZ '2000-01-01 00:00:00+00') AS "time",
             COUNT(*)::int                      AS "totalChecks",
             COUNT(*) FILTER (WHERE is_up)::int AS "upChecks",
             ROUND(AVG(response_time_ms) FILTER (WHERE is_up))::int AS "avgResponseTimeMs"
      FROM checks
      WHERE monitor_id = ${monitorId} AND checked_at >= ${from}
      GROUP BY 1
      ORDER BY 1
    `,
  ]);

  const s = summaryRows[0]!;
  return {
    monitorId,
    period,
    from,
    to,
    totalChecks: s.totalChecks,
    upChecks: s.upChecks,
    downChecks: s.totalChecks - s.upChecks,
    uptimePercent: percent(s.upChecks, s.totalChecks),
    responseTimeMs: { avg: s.avg, min: s.min, max: s.max, p95: s.p95 },
    bucketSeconds,
    timeline: buckets.map((b) => ({ ...b, uptimePercent: percent(b.upChecks, b.totalChecks) })),
  };
}
