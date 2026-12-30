import { z } from "zod";

const fields = {
  name: z.string().trim().min(1).max(100),
  url: z.url({ protocol: /^https?$/ }).max(2048),
  method: z.enum(["GET", "HEAD"]),
  intervalSeconds: z.int().min(10).max(86_400),
  timeoutMs: z.int().min(500).max(30_000),
  expectedStatus: z.int().min(100).max(599).nullable(),
  isActive: z.boolean(),
};

// مقدارهای پیش‌فرض توی schema.prisma تعریف شدن
export const createMonitorSchema = z.strictObject({
  name: fields.name,
  url: fields.url,
  method: fields.method.optional(),
  intervalSeconds: fields.intervalSeconds.optional(),
  timeoutMs: fields.timeoutMs.optional(),
  expectedStatus: fields.expectedStatus.optional(),
  isActive: fields.isActive.optional(),
});

export const updateMonitorSchema = createMonitorSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, "Body must contain at least one field");

export const idSchema = z.coerce.number().int().positive().max(2_147_483_647);

export const checksQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(500).default(50),
});

export const statsQuerySchema = z.object({
  period: z.enum(["1h", "24h", "7d", "30d"]).default("24h"),
});
