import { Router, type Request } from "express";
import { prisma } from "../db.js";
import { NotFoundError } from "../lib/errors.js";
import {
  checksQuerySchema,
  createMonitorSchema,
  idSchema,
  statsQuerySchema,
  updateMonitorSchema,
} from "../lib/schemas.js";
import { getMonitor, listMonitors } from "../services/monitors.js";
import { getStats } from "../services/stats.js";

export const monitorsRouter = Router();

const parseId = (req: Request) => idSchema.parse(req.params.id);

async function assertExists(id: number) {
  if (!(await prisma.monitor.count({ where: { id } }))) throw new NotFoundError();
}

monitorsRouter.post("/", async (req, res) => {
  const data = createMonitorSchema.parse(req.body);
  const monitor = await prisma.monitor.create({ data });
  res.status(201).json(monitor);
});

monitorsRouter.get("/", async (_req, res) => {
  res.json(await listMonitors());
});

monitorsRouter.get("/:id", async (req, res) => {
  const monitor = await getMonitor(parseId(req));
  if (!monitor) throw new NotFoundError();
  res.json(monitor);
});

monitorsRouter.patch("/:id", async (req, res) => {
  const id = parseId(req);
  const data = updateMonitorSchema.parse(req.body);
  // بعد از تغییر، بلافاصله دوباره چک بشه
  const monitor = await prisma.monitor.update({
    where: { id },
    data: { ...data, nextCheckAt: new Date() },
  });
  res.json(monitor);
});

monitorsRouter.delete("/:id", async (req, res) => {
  await prisma.monitor.delete({ where: { id: parseId(req) } });
  res.status(204).end();
});

monitorsRouter.get("/:id/checks", async (req, res) => {
  const id = parseId(req);
  const { limit } = checksQuerySchema.parse(req.query);
  await assertExists(id);
  const checks = await prisma.check.findMany({
    where: { monitorId: id },
    orderBy: { checkedAt: "desc" },
    take: limit,
  });
  res.json(checks);
});

monitorsRouter.get("/:id/stats", async (req, res) => {
  const id = parseId(req);
  const { period } = statsQuerySchema.parse(req.query);
  await assertExists(id);
  res.json(await getStats(id, period));
});
