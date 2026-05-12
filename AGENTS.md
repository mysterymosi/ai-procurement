# Agent instructions (AI Procurement)

Agents working in this repo **must use every installed project skill** that applies to the task—not only when explicitly mentioned.

**Cursor:** Persistent instructions also live in **[`.cursor/rules/use-installed-skills.mdc`](.cursor/rules/use-installed-skills.mdc)** (`alwaysApply: true`) so the agent always knows how to pick skills.

## Discover installed skills

1. Read [`skills-lock.json`](skills-lock.json) for the canonical list of installed skills (name → source, `skillPath`).
2. Each skill’s entrypoint is **[`.agents/skills/<name>/SKILL.md`](.agents/skills/)** — treat that file as the primary instructions for that skill.
3. If `skills-lock.json` and the filesystem disagree (e.g. after a manual install), prefer the directories present under **`.agents/skills/*/SKILL.md`** and update `skills-lock.json` when appropriate.

## When to load which skill

| Skill    | Path                         | Use when |
| -------- | ---------------------------- | -------- |
| **nextjs** | [`.agents/skills/nextjs/SKILL.md`](.agents/skills/nextjs/SKILL.md) | Anything touching Next.js App Router: `src/app/**`, routing, layouts, Server Components / Actions, middleware or proxy, `next.config.*`, fetching/caching, Vercel deploy, or Next CLI. Follow linked references under `.agents/skills/nextjs/references/` when the SKILL points there. |
| **shadcn** | [`.agents/skills/shadcn/SKILL.md`](.agents/skills/shadcn/SKILL.md) | Anything touching UI: `components.json`, `src/components/ui/**`, Tailwind + design tokens, forms, dialogs, CLI adds (`shadcn`), composition, icons. Follow rule files linked from that SKILL (e.g. `.agents/skills/shadcn/rules/*.md`). |
| **supabase** | [`.agents/skills/supabase/SKILL.md`](.agents/skills/supabase/SKILL.md) | Auth, `@supabase/ssr`, sessions/cookies, `src/lib/supabase/**`, SQL migrations / RLS, service role vs anon keys, or any Supabase product (DB, Realtime, Storage, etc.). |
| **ui-ux-pro-max** | [`.agents/skills/ui-ux-pro-max/SKILL.md`](.agents/skills/ui-ux-pro-max/SKILL.md) | UI structure, visual design, interactions, UX/accessibility, typography/color/layout/responsive polish—skip for pure backend-only tasks. |

**Overlap:** Most feature work touches **both** Next.js and shadcn (often **ui-ux-pro-max** for design quality); persistence and security touch **supabase** too. Read **every** applicable SKILL entrypoint before writing code.

## Workflow (required)

1. **Classify** the change (Next-only, UI-only, design/UX, or both).
2. **Read** the corresponding `.agents/skills/<name>/SKILL.md` file(s) for this session **before** editing—don’t rely only on general training.
3. **Apply** conventions from those skills (patterns, deprecations, composition rules, CLI usage).
4. **Add new skills** via the Skills CLI when the project gains them; then extend the table above and ensure [`skills-lock.json`](skills-lock.json) stays accurate.

## MCP / tooling

If the shadcn SKILL mentions MCP ([`.agents/skills/shadcn/mcp.md`](.agents/skills/shadcn/mcp.md)), use the configured shadcn MCP in the IDE when it reduces registry or API mismatches—still obey the same SKILL and rules.

---

<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

For **this repo**, prefer the **installed Next.js skill** at [`.agents/skills/nextjs/SKILL.md`](.agents/skills/nextjs/SKILL.md) alongside upstream docs.
<!-- END:nextjs-agent-rules -->
