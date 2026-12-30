import "dotenv/config";
import { app } from "./app.js";
import { prisma } from "./db.js";
import { startScheduler, stopScheduler } from "./services/scheduler.js";

const port = Number(process.env.PORT) || 3000;

// اگر دیتابیس در دسترس نباشه همین اول خطا بده
await prisma.$queryRaw`SELECT 1`;

const server = app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${port}`);
  startScheduler();
});

function shutdown() {
  stopScheduler();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
