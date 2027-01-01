import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";

let server: Server;
let base: string;

// قبل از تست‌ها: سرور رو روی یه پورت خالی بالا بیار
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

// بعد از تست‌ها: همه‌چیز رو ببند
after(async () => {
  server.close();
  await prisma.$disconnect();
});

const post = (body: unknown) =>
  fetch(`${base}/monitors`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

test("GET /health سالم بودن سرور رو برمی‌گردونه", async () => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: "ok" });
});

test("آدرس نامعتبر رد می‌شه", async () => {
  const res = await post({ name: "bad", url: "not-a-url" });
  assert.equal(res.status, 400);
});

test("مانیتور ساخته، خونده و حذف می‌شه", async () => {
  const created = await post({ name: "test", url: "https://example.com" });
  assert.equal(created.status, 201);
  const { id } = (await created.json()) as { id: number };

  const found = await fetch(`${base}/monitors/${id}`);
  assert.equal(found.status, 200);
  assert.equal(((await found.json()) as { status: string }).status, "unknown");

  const deleted = await fetch(`${base}/monitors/${id}`, { method: "DELETE" });
  assert.equal(deleted.status, 204);
});

