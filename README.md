# AI Procurement (MVP)

Next.js + Supabase + pluggable AI providers + Resend + shadcn/ui — procurement/grant listings, saved notices, and AI-assisted bid drafts.

## Quick start

```bash
cp .env.example .env.local
# Fill Supabase + one AI provider key (+ optional Resend) keys

# Apply schema: run supabase/migrations/*.sql in order in the Supabase SQL editor

npm install
npm run dev
```

Full runbook, architecture, env matrix, and smoke tests: **[HANDOVER.md](./HANDOVER.md)**.

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run lint` — ESLint
