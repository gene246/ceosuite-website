# Agent guide (Claude Code and Codex)

Both Claude Code and OpenAI Codex work in this repo. `CLAUDE.md` points here, so this file is the single source of rules. Keep it current; do not fork the rules into two files.

## What this is
A live **client** website, static HTML/CSS/JS, deployed to Render. No framework, no bundler, no npm dependencies.
- **CEO SUITE** (`ceosuite/`): serviced offices, meeting rooms, co-working, virtual office; office space for rent/sale. Ivory + burgundy theme.
- **Work Wise** (`workwise/`): office/workspace renting for individual parties. Bright blue-and-white theme.
- `shared/`: CSS, JS, fonts, data and images used by both brands.

## Hard rules
1. **Do not change the architecture.** No frameworks, bundlers, new runtime dependencies, folder moves, route/URL changes or rewrites of existing systems. Make the smallest change that does the job. Preserve existing URLs.
2. **Never edit generated output:** `dist/`, `dist-reference/`, locale folders (`/en-*`, `/zh-*`, `/workwise/en-*`, ...), `shared/js/env.generated.js`. Edit originals in `ceosuite/`, `workwise/`, `shared/`.
3. **Never commit `.env` or secrets.** Domain and contact values live in `.env` locally and the Render dashboard in production. They end up in public JS/HTML, so never put secrets in them.
4. **Do not hardcode the domain** or contact details in pages or scripts. Use `SITE_URL` (see `scripts/seo.mjs`) and the `*_WHATSAPP_NUMBER` / `*_CONTACT_EMAIL` variables (see `scripts/env.mjs`).
5. **Do not weaken security or the CSP** in `render.yaml` / `scripts/security-policy.mjs`. Tests pin them; change both together and only when asked.
6. Keep brand identities separate (colours, fonts, copy). Font rules: see README "Typography".
7. Copy/legal content belongs to the client; do not invent prices, addresses, claims or policy text.

## Commands
- `npm run dev`: preview at http://localhost:8080 (renders locale routes live)
- `npm run validate`: full gate (syntax, checks, dependencies, build, tests). Run before saying work is done.
- `npm run build`: produces `dist/`
- `npm run env`: regenerates `shared/js/env.generated.js`
- Browser checks (`python scripts/test-*.py`) need the dev server running; pick only the ones relevant to your change.
- If validation says official content is stale after an HTML edit, follow `docs/start-here.txt` / `docs/localization.md`. Never disable the check.

## Environment variables
| Variable | Purpose |
| --- | --- |
| `SITE_URL` | Public origin (e.g. `https://www.example.com`). Drives `robots.txt` and `sitemap.xml`. Falls back to Render's `RENDER_EXTERNAL_URL`. Empty is allowed. |
| `CEOSUITE_WHATSAPP_NUMBER`, `CEOSUITE_CONTACT_EMAIL` | CEO SUITE enquiry destinations |
| `WORKWISE_WHATSAPP_NUMBER`, `WORKWISE_CONTACT_EMAIL` | Work Wise enquiry destinations |

Add a new variable in four places: `.env.example`, `render.yaml` (`sync: false`), the reading script, and this table.

## Working alongside the other agent
- Run `git status` and `git log -5` first. Treat uncommitted changes you did not make as the other agent's or the owner's work: do not revert, reformat or "clean up" them.
- Stay within the files the task needs. No drive-by refactors or mass formatting.
- Prefer a branch per task (`claude/<topic>`, `codex/<topic>`); the owner merges to `main`.
- Commit only when asked. Small, focused commits. Never force-push, reset --hard, or skip hooks.
- Record non-obvious decisions in the owning doc under `docs/` instead of new parallel plan files.

## Deploy (Render)
`render.yaml` is the blueprint: static site, `npm run build`, publish `dist/`, Node 22.23.5. Attach the custom domain in the Render dashboard (Settings > Custom Domains), then set `SITE_URL` to it and redeploy. Public env vars are declared `sync: false`, so set them in the dashboard.
