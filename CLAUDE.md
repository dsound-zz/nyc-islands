@AGENTS.md

# NYC Islands

A Next.js App Router app to track which NYC islands you've visited.

## Stack

- **Next.js 16** (App Router, Turbopack) — read `node_modules/next/dist/docs/` before touching Next.js APIs
- **Prisma 7** with `@prisma/adapter-pg` driver adapter — Prisma 7 requires an explicit adapter, it no longer manages connections itself
- **Prisma Postgres** (hosted at `db.prisma.io`) — connection string in `.env.local` as `DATABASE_URL`
- **Tailwind CSS v4**
- **React 19** — `useOptimistic` for instant checkbox feedback

## Key files

- `prisma/schema.prisma` — `Island` model (`id`, `pageid`, `name`, `visited`), mapped to `islands` table
- `prisma.config.ts` — loads `.env.local` then `.env` so Prisma CLI picks up `DATABASE_URL`
- `lib/db.ts` — Prisma client singleton using `PrismaPg` adapter
- `lib/islands-data.ts` — static seed list of 18 NYC islands with Wikipedia `pageid` values
- `app/actions.ts` — `toggleVisited(pageid)` server action; uses `$executeRaw` for atomic `NOT visited` flip
- `app/components/IslandList.tsx` — `'use client'` component; each row is a `<form>` with an async action so React wraps it in a transition, enabling `useOptimistic`
- `app/page.tsx` — async server component; `force-dynamic` to prevent build-time DB access
- `app/api/seed/route.ts` — `GET /api/seed` inserts islands with `skipDuplicates: true`

## Commands

```bash
npm run dev                         # start dev server
npx prisma migrate dev --name <n>   # apply schema changes
npx prisma generate                 # regenerate client after schema change (output: lib/generated/prisma)
npx prisma studio                   # browse DB in browser
```

## First-time setup

1. `vercel env pull .env.local` — pulls `DATABASE_URL` from Vercel
2. `npx prisma migrate dev --name init` — creates the `islands` table
3. `npm run dev` + `GET /api/seed` — inserts the 18 islands
