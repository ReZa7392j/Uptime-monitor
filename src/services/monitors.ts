import { prisma } from "../db.js";
import type { Check, Monitor } from "../generated/prisma/client.js";

function statusOf(monitor: Pick<Monitor, "isActive">, lastCheck: Pick<Check, "isUp"> | undefined) {
  if (!monitor.isActive) return "paused";
  if (!lastCheck) return "unknown";
  return lastCheck.isUp ? "up" : "down";
}

export async function listMonitors() {
  const monitors = await prisma.monitor.findMany({
    orderBy: { id: "asc" },
  });

  // برای هر مانیتور فقط ۵ ردیف آخر، با استفاده از ایندکس (monitor_id, checked_at)
  const checks = await prisma.$queryRaw<Check[]>`
    SELECT c.id,
           c.monitor_id       AS "monitorId",
           c.is_up            AS "isUp",
           c.status_code      AS "statusCode",
           c.response_time_ms AS "responseTimeMs",
           c.error,
           c.checked_at       AS "checkedAt"
    FROM monitors m
    CROSS JOIN LATERAL (
      SELECT * FROM checks
      WHERE checks.monitor_id = m.id
      ORDER BY checked_at DESC
      LIMIT 5
    ) c
    ORDER BY c.monitor_id, c.checked_at DESC
  `;

  return monitors.map((monitor) => {
    const lastChecks = checks.filter((c) => c.monitorId === monitor.id);
    return { ...monitor, status: statusOf(monitor, lastChecks[0]), lastChecks };
  });
}

export async function getMonitor(id: number) {
  const monitor = await prisma.monitor.findUnique({
    where: { id },
    include: {
      checks: { orderBy: { checkedAt: "desc" }, take: 1 },
      _count: { select: { checks: true } },
    },
  });
  if (!monitor) return null;

  const { checks, _count, ...data } = monitor;
  return {
    ...data,
    status: statusOf(monitor, checks[0]),
    lastCheck: checks[0] ?? null,
    totalChecks: _count.checks,
  };
}
