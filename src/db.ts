import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

export const prisma = new PrismaClient({
  // این دو فیلد توی هیچ خروجی‌ای برنمی‌گردن (توی دیتابیس می‌مونن)
  omit: { monitor: { createdAt: true, updatedAt: true } },
  // مهم: سشن باید UTC باشه، وگرنه اگر timezone سرور دیتابیس چیز دیگه‌ای باشه
  // (مثلاً Asia/Tehran) زمان‌ها جابه‌جا ذخیره می‌شن
  adapter: new PrismaPg({ connectionString, options: "-c timezone=UTC" }),
});
