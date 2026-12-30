# Uptime Monitor (backend)

Node.js 22.12+ · Express 5 · Prisma 7 · PostgreSQL · TypeScript (ESM)

## اجرا

```bash
npm install
npx prisma migrate dev --name init   # ساخت جدول‌ها
npm run db:generate                  # توی Prisma 7 خودکار اجرا نمی‌شه
npm run dev
```

آدرس دیتابیس توی `.env` هست (از روی `.env.example`).
`migrate dev` برای shadow database به دسترسی `CREATEDB` نیاز داره:
`ALTER ROLE uptime CREATEDB;`

Production: `npm run build && npx prisma migrate deploy && npm start`

## جدول‌ها

`monitors` (1) ── (N) `checks`، با `ON DELETE CASCADE` و ایندکس `(monitor_id, checked_at DESC)`.

## API

| متد | مسیر | توضیح |
|---|---|---|
| GET | `/health` | سلامت سرور |
| POST | `/monitors` | ساخت مانیتور |
| GET | `/monitors` | لیست با وضعیت و ۵ چک آخر |
| GET | `/monitors/:id` | جزئیات |
| PATCH | `/monitors/:id` | تغییر (هر فیلدی) |
| DELETE | `/monitors/:id` | حذف مانیتور و چک‌هاش |
| GET | `/monitors/:id/checks?limit=50` | تاریخچه (حداکثر 500) |
| GET | `/monitors/:id/stats?period=24h` | آمار: `1h`, `24h`, `7d`, `30d` |

```bash
curl -X POST localhost:3000/monitors -H 'content-type: application/json' \
  -d '{"name":"Google","url":"https://www.google.com","intervalSeconds":30}'
```

فیلدها: `name`, `url` (اجباری) و `method` (`GET`/`HEAD`)، `intervalSeconds` (10 تا 86400، پیش‌فرض 60)،
`timeoutMs` (500 تا 30000، پیش‌فرض 5000)، `expectedStatus` (پیش‌فرض null = هر 2xx/3xx)، `isActive`.

`status`: `up` / `down` / `unknown` (هنوز چک نشده) / `paused`.

## UI (پوشه‌ی web)

React + Vite. بک‌اند باید روی پورت 3000 روشن باشه؛ درخواست‌های `/api` با proxy خود Vite بهش می‌رسن.

```bash
cd web
npm install
npm run dev     # http://localhost:5173
```
