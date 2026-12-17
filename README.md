# Second Beginning — website & admin

Full-stack website for **Second Beginning Welfare Foundation**, a community for women 50+ in Nagpur
(Section 8 company, CIN U88100ME2026NPL476340 · NGO DARPAN MH/2026/1186341).

## What's inside

| Folder | What it is | Tech |
| --- | --- | --- |
| `apps/web` | Public website + admin panel (`/admin`) | Next.js 15, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Lucide icons, Motion, Recharts |
| `apps/api` | REST API, WhatsApp webhook, background jobs | Node.js, Express 5, TypeScript, Prisma 6 + PostgreSQL, Redis cache, BullMQ |
| `legacy/static-preview` | The earlier static homepage preview (22 Nov 2026), kept for reference | HTML/CSS/JS |

### Website
Home (video hero, founder, journey timeline, news, voices, team), About, Activities, Events (RSVP),
Gallery (lightbox), News (press clippings), Join (3-step form), Contact. Mobile-first, works on phones,
tablets, laptops and desktops; “Bigger text” toggle for older readers; reduced-motion support.

**Only real photographs and videos are used** — event photos, video stills and newspaper clippings supplied
by the client. No AI-generated images.

### WhatsApp
- Floating WhatsApp helper with ready-made messages, WhatsApp buttons across the site (Vidhi Jha, +91 93090 19127).
- After joining / RSVP / contact, the visitor can continue on WhatsApp with their reference number.
- If the API/database is not connected, every form **falls back to a pre-filled WhatsApp message**, so no enquiry is lost.
- Optional WhatsApp Cloud API (Meta): automatic welcome template, admin alerts, event reminders 24 h before
  (BullMQ delayed jobs), and a webhook that turns incoming WhatsApp messages into enquiries in the admin panel.

### Admin panel (`/admin`)
Dashboard with live charts (enquiries over 30 days, sources, pipeline, interests, areas), members & enquiries
(search, filters, status, notes, one-click WhatsApp reply, CSV export), events manager with RSVP lists,
team & member stories, and website settings (phone, fee, socials, director’s message) — no code needed.

## Run locally

```sh
docker compose up -d                      # Postgres 16 + Redis 7
cd apps/api && cp .env.example .env && npm install
npx prisma migrate deploy && npm run seed && npm run dev      # API on :4000
cd ../web && npm install && npm run dev                       # website on :3000
```
Admin login uses `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `apps/api/.env`.

## Live addresses
- Website: https://secondbeginning.in (`www.` redirects here)
- Admin panel: https://admin.secondbeginning.in (`secondbeginning.in/admin/...` redirects here)

Domain registered at Hostinger; DNS there points `@` (A 216.198.79.1, 64.29.17.1), `www` and `admin` (CNAME) at Vercel.
The admin subdomain is served by the website project; `apps/web/src/middleware.ts` maps it onto `/admin`.

## Deploy (Vercel)

Two Vercel projects from this repo:

1. **Website** — Root Directory `apps/web`, framework Next.js.
   Env: `API_URL` (the API project URL), `NEXT_PUBLIC_WHATSAPP_NUMBER=919309019127`,
   `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_ALLOW_INDEXING=true` only when the client approves public launch
   (until then pages are `noindex`).
2. **API** — Root Directory `apps/api` (uses `apps/api/vercel.json`; the build runs migrations and the seed).
   Env: `DATABASE_URL` and `DIRECT_URL` (Postgres, e.g. Supabase pooler; add `?schema=...` if sharing a database),
   `JWT_SECRET`, `CORS_ORIGIN` (website URL), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `REDIS_URL` and `WHATSAPP_*`.

On Vercel’s serverless functions, notification jobs run inline. For delayed event reminders, set `REDIS_URL`
(e.g. Upstash) and run `npm run worker` on an always-on host (Railway/Render), with `RUN_WORKER=false` on the API.

## Still needed from the client
Membership fee · upcoming event dates & venues · photos/bios for office bearers · Facebook & WhatsApp-community links ·
member testimonials · approval of founder photo and public launch · confirm audience wording (50+ vs 40+).
