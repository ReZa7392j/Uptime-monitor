import { prisma } from "../db.js";
import type { Monitor } from "../generated/prisma/client.js";
import { checkUrl } from "./checker.js";

const TICK_MS = 1000;
const MAX_CONCURRENT = 20;

const running = new Set<number>();
let timer: NodeJS.Timeout | undefined;
let ticking = false;

async function runCheck(monitor: Omit<Monitor, "createdAt">) {
  running.add(monitor.id);
  try {
    const startedAt = new Date();
    // updateMany اگر مانیتور وسط کار حذف شده باشه خطا نمی‌ده
    // updatedAt دستی حفظ می‌شه تا فقط با ویرایش کاربر عوض بشه
    await prisma.monitor.updateMany({
      where: { id: monitor.id },
      data: {
        nextCheckAt: new Date(startedAt.getTime() + monitor.intervalSeconds * 1000),
        updatedAt: monitor.updatedAt,
      },
    });

    const result = await checkUrl(monitor);

    // اگر مانیتور حذف شده باشه، چیزی ذخیره نکن
    const exists = await prisma.monitor.count({ where: { id: monitor.id } });
    if (exists) {
      await prisma.check.create({ data: { monitorId: monitor.id, checkedAt: startedAt, ...result } });
    }
  } catch (err) {
    console.error(`Check failed for monitor ${monitor.id}:`, err);
  } finally {
    running.delete(monitor.id);
  }
}

async function tick() {
  const free = MAX_CONCURRENT - running.size;
  if (ticking || free <= 0) return;
  ticking = true;
  try {
    const due = await prisma.monitor.findMany({
      where: { isActive: true, nextCheckAt: { lte: new Date() }, id: { notIn: [...running] } },
      orderBy: { nextCheckAt: "asc" },
      take: free,
      // اینجا updatedAt لازمه (برای اینکه با هر چک عوض نشه)
      omit: { updatedAt: false },
    });
    for (const monitor of due) void runCheck(monitor);
  } catch (err) {
    console.error("Scheduler error:", err);
  } finally {
    ticking = false;
  }
}

export function startScheduler() {
  timer = setInterval(() => void tick(), TICK_MS);
}

export function stopScheduler() {
  clearInterval(timer);
}
