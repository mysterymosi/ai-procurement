# AI Procurement MVP — Handover

## Architecture (one pager)

- **App:** Next.js 16 App Router + TypeScript + Tailwind CSS + [shadcn/ui](https://ui.shadcn.com/) (Base UI presets) in [`src/app`](src/app).
- **Auth & DB:** Supabase Auth (cookie sessions via `@supabase/ssr`) + Postgres tables with **RLS**. Server mutations use the anon client as the logged-in user so policies apply; **admin bulk import** uses the **service role** key only on protected server actions after `ADMIN_EMAILS` checks.
- **AI:** Pluggable draft providers via [`src/lib/ai/provider.ts`](src/lib/ai/provider.ts). OpenAI, Gemini, and Groq adapters share one bid-draft interface; [`src/app/actions/ai-draft.ts`](src/app/actions/ai-draft.ts) applies per-user **rate limiting** (in-memory, per server instance).
- **Email:** Resend helpers in [`src/lib/email.ts`](src/lib/email.ts); welcome ping via [`src/app/api/email/welcome/route.ts`](src/app/api/email/welcome/route.ts); optional deadline reminders via [`src/app/api/cron/reminders/route.ts`](src/app/api/cron/reminders/route.ts).

```mermaid
flowchart LR
  subgraph client [Browser]
    NextApp[Next.js_app]
  end
  subgraph server [Vercel]
    Routes[Server_routes_and_actions]
  end
  subgraph supa [Supabase]
    Auth[Auth]
    PG[(Postgres_RLS)]
  end
  subgraph ext [External]
    AI[AI provider]
    R[Resend]
  end
  NextApp --> Routes
  Routes --> Auth
  Routes --> PG
  Routes --> AI
  Routes --> R
```

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` and fill values.

| Variable                               | Purpose                                                     |
| -------------------------------------- | ----------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL                                        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`        | Supabase anon key (browser + server user-scoped)            |
| `SUPABASE_SERVICE_ROLE_KEY`            | **Server only** — CSV/JSON admin import (bypasses RLS)      |
| `ADMIN_EMAILS`                         | Comma-separated emails allowed at `/admin/import`           |
| `AI_PROVIDER`                          | `openai`, `gemini`, or `groq`; defaults to `openai`         |
| `OPENAI_API_KEY` / `OPENAI_MODEL`      | OpenAI bid generation; model defaults to `gpt-4o-mini`      |
| `GEMINI_API_KEY` / `GEMINI_MODEL`      | Gemini bid generation; model defaults to `gemini-2.5-flash` |
| `GROQ_API_KEY` / `GROQ_MODEL`          | Groq bid generation; model defaults to `openai/gpt-oss-20b` |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Transactional email (optional if unset)                     |
| `CRON_SECRET`                          | Bearer token for `/api/cron/reminders`                      |
| `NEXT_PUBLIC_SITE_URL`                 | Canonical site URL for links in emails                      |

## Database migrations

1. Create a Supabase project.
2. Run the SQL files in [`supabase/migrations`](supabase/migrations) in filename order in the Supabase SQL editor (or via Supabase CLI linked project).

This creates `profiles`, `opportunities`, `saved_opportunities`, `bid_drafts`, RLS policies, and an `auth.users` trigger to seed `profiles`. Later migrations add AI provider metadata to saved drafts.

**Note:** If Postgres rejects `EXECUTE FUNCTION` on triggers, replace with `EXECUTE PROCEDURE` for your server version, or create triggers from the Supabase dashboard SQL templates.

## Deploy (Vercel + Supabase)

1. Push the repo to GitHub/GitLab and import into Vercel.
2. Add all env vars (including `SUPABASE_SERVICE_ROLE_KEY` only on Vercel **server** scope).
3. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
4. Optional: add a Vercel Cron job hitting `GET /api/cron/reminders` daily with header `Authorization: Bearer CRON_SECRET`.

## Operations

### Seed opportunities

1. Add your login email to `ADMIN_EMAILS`.
2. Visit `/admin/import` while signed in.
3. Upload CSV or paste JSON (see UI for column names). Max **500** rows per request.

### Smoke-test checklist

1. Sign up / confirm email (if enabled) / log in.
2. `/admin/import` inserts at least one procurement + one grant row.
3. `/opportunities` — keyword, country, type, deadline filters return expected rows; pagination works.
4. Open detail — save / unsave (logged in); AI bid link respects auth.
5. `/opportunities/[id]/bid` — generate draft (requires the API key for `AI_PROVIDER`); edit output; save draft.
6. `/dashboard` — saved rows and drafts listed; edit draft via `/drafts/[id]`.
7. `/profile` — update company fields; confirm AI context mentions company on next generation.
8. `POST /api/email/welcome` once per user (triggered from dashboard mount) — verify Resend logs if configured.
9. `GET /api/cron/reminders` with valid bearer — no 401; logs attempted sends.

## Data sources & legal (MVP stance)

- **This MVP does not ship live Contracts Finder / TED / SAM.gov connectors.** Content is expected via **admin CSV/JSON** or future workers.
- Curated feeds may omit attachments and amendments — the UI reminds users to verify on the **official `source_url`**.
- Automating third-party portals may implicate **terms of use** and **copyright**; treat scraping as out-of-scope unless counsel approves.

## Known limitations

- **Rate limiting** is in-process RAM only — scale-out requires Redis/Upstash (per original plan).
- **AI safety:** outputs can hallucinate; footer + bid page copy stress human verification.
- **GDPR:** privacy stub at `/privacy`; export/delete is manual “contact operator” until automated.

## Agent skill

The repo includes the optional shadcn skill under [`.agents/skills/shadcn`](.agents/skills/shadcn) (installed via `npx skills add shadcn/ui@shadcn`).
