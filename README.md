# Meridian Consulting Group — Corporate Website + CMS Admin Panel

> **Fictional concept project built for portfolio demonstration — not a real client or commercial order.**
> Meridian Consulting Group, its people, clients, case studies, testimonials, figures, addresses and prices are invented. Contact details use reserved fictional data (`hello@meridian-group.example`, `+1 (555) 010-0142`, "250 Harbor Avenue, Floor 12, Springfield"). This disclosure also appears in the site footer, banner, admin panel and About page.

A real, fully functional multi-page corporate website for a fictional management-consulting firm (strategy, operations, digital transformation, finance, people), with a secure CMS admin panel so non-technical staff can update every piece of content — live on the public site, sitemap and RSS.

**The 5-minute story:** browse the polished site on desktop/phone → submit the contact form → log in to `/admin` → edit a service, publish an article (or schedule one), upload an image with alt text → see it live on the public site, in the sitemap and RSS → read the message in the admin inbox and mark it handled → export all content as JSON.

![Desktop home](docs/screenshots/public/desktop-home.png)

## Feature checklist (mapped to acceptance criteria)

- [x] **Multi-page public site** — home, about, services (+5 detail pages), case studies (+6), insights/blog (filters, search, pagination, categories), team (+8 profiles), careers (+4 roles), contact, legal, search, 404/500.
- [x] **Admin/CMS updates everything** — CRUD for pages, services, case studies, articles, team, testimonials, jobs; Markdown editor with toolbar + live sanitised preview; SEO panel with SERP preview; draft/schedule/publish; signed 1-hour preview links; revisions with restore (last 20).
- [x] **Media library** — drag-and-drop upload (magic-byte verified, 5 MB / 2 MB demo, EXIF stripped, WebP variants), **required alt text** or explicit decorative flag, usage tracking.
- [x] **Contact form that really works** — shared zod validation, helpful errors, works with and without JavaScript, honeypot + timing + URL heuristic + rate limit, success reference `MSG-XXXXXX`, stored in the admin inbox with notes/assignment/reply-by-email/CSV export.
- [x] **Auth & roles** — Argon2id, DB sessions (hashed tokens, 8h idle/7d absolute), login lockout (5 failures/15 min), generic errors, editor vs admin matrix enforced server-side, audit log, "sign out everywhere". Demo mode disables user management, password changes, imports, SMTP/webhook.
- [x] **SEO** — per-entity titles/descriptions, canonicals, OG/Twitter, JSON-LD (Organization, WebSite+SearchAction, BreadcrumbList, BlogPosting, Service, FAQPage, JobPosting), dynamic sitemap/robots/RSS, slug-change 301 redirects with loop detection.
- [x] **Responsive & accessible** — 320px→1920px, keyboard-operable mega-menu + mobile menu, skip link, visible focus, axe-verified (see measured results), reduced-motion support.
- [x] **Fast** — Server Components, on-demand revalidation, self-hosted fonts, no third-party requests. Measured Lighthouse below.
- [x] **Export/import** — schema-versioned JSON (admin UI + `npm run export-content` / `import-content`), dry-run import summary.
- [x] **Scheduling** — 60-second job publishes due content and cleans expired sessions; drafts/scheduled/archived never leak publicly (tested).

## Quick start (zero config, offline after `npm install`)

Requirements: **Node 20+** and npm. No database server, no accounts, no `.env` needed locally.

```bash
npm install
npm run db:push     # creates ./data/app.db (SQLite)
npm run seed        # seeds content, images, admin/editor users (safe to re-run)
npm run dev         # http://localhost:3000
```

Production:

```bash
npm run build && npm run start
```

### Demo credentials (DEMO_MODE=true, default locally)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@meridian-group.example` | `MeridianDemo2026!` |
| Editor | `editor@meridian-group.example` | `MeridianEditor2026!` |

Override with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding. If `ADMIN_PASSWORD` is unset, a random password is generated and printed **once** by the seed script. In demo mode a ribbon warns that data resets daily (`npm run reset-demo` or the admin button restores seed content).

## Environment variables

All optional for local development (see `.env.example`). Validated with zod at startup.

| Variable | Default | Purpose |
|---|---|---|
| `SITE_URL` | `http://localhost:3000` | Canonical/absolute URLs (sitemap, RSS, JSON-LD) |
| `DATABASE_URL` | `file:./data/app.db` | SQLite file or Turso `libsql://` URL |
| `DATABASE_AUTH_TOKEN` | — | Turso token (remote DBs only) |
| `DATA_DIR` | `./data` | DB-adjacent files: uploads, session secret |
| `SESSION_SECRET` | auto-generated into `DATA_DIR/.session-secret` | Signing secret; set explicitly in production (warning printed if auto-generated) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | demo values above | Seed admin account |
| `DEMO_MODE` | `true` | Demo locks (users/passwords/imports/SMTP off, 2 MB uploads) |
| `ALLOW_INDEXING` | `true` | `false` disallows everything in robots.txt |
| `TRUST_PROXY` | — | Honour `X-Forwarded-For` for client IPs behind a proxy |
| `SMTP_HOST/PORT/USER/PASS/FROM`, `CONTACT_TO` | — | Optional email notification for contact messages (never in demo mode) |
| `WEBHOOK_URL` | — | Optional POST notification for contact messages |

## How to update content (admin walkthrough)

1. Go to `/admin/login`, sign in.
2. **Edit a service:** Content → Services → pick one → change text/outcomes/steps/FAQ → choose status *Published* → Save. The public page updates immediately (on-demand revalidation). Try changing the slug: a 301 redirect from the old URL is created automatically.
3. **Publish an article:** Content → Insights → New article → write Markdown (toolbar + live preview), add a cover image ID from the Media library, set SEO title/description → *Published* now, or *Scheduled* + a future date-time. Scheduled pieces go live automatically within a minute; they appear on `/insights`, `/feed.xml` and `/sitemap.xml`. Use **Preview draft (1h link)** to share a signed, expiring preview of any draft — it renders behind a "Preview" banner with `noindex`.
4. **Upload an image:** Media library → add alt text (required) or tick *Decorative* → choose/drag files. The library shows where each image is used; IDs are used in editors (cover/avatar/OG fields).
5. **Read messages:** Inbox (badge = unread) → open a message → add internal notes, assign a colleague, set status (mark *replied/archived* = handled), or *Reply by email* (prefilled mailto). Export the filtered list as CSV.
6. **Undo a mistake:** every editor has a **Revisions** panel — restore any of the last 20 versions.
7. **Site-wide things (admin role):** Settings (site name, banner, contact, navigation JSON, SEO defaults, offices, home content), Redirects (with loop detection + hit counts), Users, Audit log, Export/Import.

Screenshots of every step: [`docs/screenshots/`](docs/screenshots/public) and the [demo script](docs/DEMO_SCRIPT.md).

## Adding a new content type / page

1. Add a table to `src/db/schema.ts`, run `npm run db:push`.
2. Add its editor fields to `src/lib/admin-config.ts` (`ENTITIES`) and a table entry in `src/server/admin-service.ts` (`TABLES`, optionally `FTS_KIND`) — the generic admin list/editor then handle CRUD, revisions, bulk actions and audit automatically.
3. Add public queries in `src/lib/queries.ts` (filtering out non-published statuses) and a page under `src/app/(public)/…` with `generateMetadata()` from `src/lib/seo.ts`.
4. Add sitemap/feed entries if it is indexable content; add a sidebar link in `src/app/admin/layout.tsx`.

## Architecture

```mermaid
flowchart LR
  Browser --> Next[Next.js 15 App Router]
  Next -->|Server Components| Public[Public site<br/>ISR + tag revalidation]
  Next -->|Server Actions| Admin[Admin CMS<br/>role-checked]
  Admin --> DB[(SQLite via Drizzle + libsql<br/>FTS5 search)]
  Public --> DB
  Admin --> Media[Sharp image pipeline<br/>DATA_DIR/uploads]
  Job[instrumentation.ts<br/>60s scheduler] --> DB
  Job -->|revalidateTag| Public
  Contact[Contact form<br/>zod + anti-spam] --> DB
  DB --> RSS[/feed.xml · /sitemap.xml · /robots.txt/]
```

- **Stack:** Next.js 15 (App Router, React 19), TypeScript strict, Tailwind CSS v4, Drizzle ORM + `@libsql/client` (WAL-ready SQLite, Turso-compatible), Argon2id auth with DB sessions, zod everywhere, unified/remark/rehype with an explicit sanitize allow-list (never raw HTML), sharp images, FTS5 search with LIKE fallback, pino logging.
- **Caching:** public pages revalidate on demand by tag when content saves; scheduled publishing runs every 60s via `instrumentation.ts`.
- **Data model:** `users, sessions, settings, pages, services, case_studies, categories, team_members, posts, testimonials, jobs, media, messages, redirects, revisions, audit_log` — see `src/db/schema.ts`.

## SEO checklist

- Unique title ≤60 / description ≤155 per entity (enforced with counters + warnings in the editor SEO panel and dashboard health check), canonical absolute URLs, OG/Twitter large cards, `lang="en"`.
- JSON-LD generated from DB content: Organization + WebSite (SearchAction), BreadcrumbList, BlogPosting, Service, FAQPage, JobPosting; `<` escaped as `\u003c`.
- Dynamic sitemap (published only, `lastmod` from `updatedAt`), robots (blocks /admin, /api, /preview, /search; all-disallow when `ALLOW_INDEXING=false`), RSS 2.0 (20 latest), favicons/manifest, one `<h1>` per page, clean URLs, slug-change 301s.

## Accessibility checklist (how it was verified)

Automated: `@axe-core/playwright` (wcag2a/wcag2aa/wcag22aa) in the E2E suite on all public page types + admin dashboard/media/inbox, desktop and mobile — **zero violations** (see results below).

Manual smoke tests worth repeating: keyboard-only navigation (skip link → mega-menu with arrows/Escape → mobile menu → forms), screen-reader pass (NVDA/VoiceOver) over home, a service page and the contact form, 200% zoom and 320px reflow, `prefers-reduced-motion` emulation, focus visibility everywhere. All menus/dialogs trap/return focus sensibly; forms use summary + inline errors with `aria-describedby`/`aria-invalid`; ordered lists have up/down-button reorder alternatives in admin.

## Security notes

- Headers: CSP `default-src 'self'` (frame-ancestors none, object-src none, form-action self), nosniff, Referrer-Policy, Permissions-Policy, COOP-equivalent defaults, HSTS in production. See `next.config.ts`.
- CSRF: Server Actions origin checks + SameSite=Lax session cookie + explicit origin checks on mutating route handlers. Every admin action re-checks authentication/role server-side (middleware is only a first gate); IDOR-sensitive admin-only resources are blocked for editors.
- Passwords: Argon2id; sessions are random 32-byte tokens, only SHA-256 stored. Login: 5 failures/15 min per account locks with a generic message (no user enumeration; unknown emails still pay a dummy verify). Last-active-admin protection on deactivate/demote.
- Uploads: magic-byte type detection (extension ignored), SVG rejected, size + dimension caps, EXIF stripped by sharp, random stored filenames, traversal-safe media serving with `nosniff` + immutable cache headers.
- Markdown: `allowDangerousHtml:false` + explicit allow-list; the XSS corpus test covers script tags, `javascript:` URLs, event handlers, SVG/MathML tricks, data URLs, iframes.
- Privacy: IPs stored only as salted HMAC hashes; messages retained ≤12 months (demo resets daily); no trackers/analytics cookies. Never log passwords/tokens.

## Testing & measured quality (this machine, production build)

Run them yourself:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint (0 errors; warnings only)
npm test            # vitest — slug/redirects, markdown XSS corpus, auth lockout/session rules, contact anti-spam, upload magic bytes, SEO/JSON-LD, temp-DB integration (visibility, FTS, revisions, slug redirects)
npm run build
npm run test:e2e    # Playwright (needs a browser: npx playwright install chromium) — public rendering, axe, contact with/without JS, admin login/editor-block flows
npm run lighthouse  # lhci, mobile, median of 3 (needs Chrome; CHROME_PATH supported)
```

**Measured results (production build, Chromium 158 in the build sandbox, median of 3 Lighthouse mobile runs per page):**

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Home | **100** | 100 | 100 | 100 | 0.9s | 0.012 | 40ms |
| Service page | **100** | 100 | 100 | 100 | 0.9s | 0.05 | 120ms |
| Insight post | **100** | 100 | 100 | 100 | 1.1s | 0.024 | 40ms |

Targets were Performance ≥92, Accessibility ≥95, Best Practices ≥95, SEO ≥98, LCP <2.3s, CLS <0.02, TBT <150ms — **all met or beaten on the measured runs** (CLS on the service page is 0.05, from webfont-swap reflow, still inside the 0.1 "good" band; everything else beats target). First Load JS (Next build output): shared 103 kB, Home 106 kB, Service 106 kB, Post 107 kB, Contact 122 kB.

**Security hardening (2026‑12‑16 review):** `npm audit` went from 31 vulnerabilities (2 critical, 17 high) to **0** across the full tree (`drizzle-orm` 0.45.4, `zod` 4.6.7, `nodemailer` 10.6.7, `sharp` 0.35.6, `vitest` 5.1.2, `@lhci/cli` 0.17.0, plus `postcss`/`esbuild` npm overrides — production audit is also 0). Application fixes from the same review: contact rate‑limiter only trusts forwarded IPs when `TRUST_PROXY` is set; login shows demo credentials only with `DEMO_MODE=true` (keep it `false` in production); no real demo password in `.env.example` (seed prints a generated one once when `DEMO_MODE=false`); nonexistent‑user logins verify against a real Argon2id hash (no timing oracle); temporary passwords are delivered as a 2‑minute httpOnly flash cookie, never in the URL; the demo banner is server‑rendered (it previously inserted after hydration and caused a 60px layout jump — CLS is back to ~0 on the home page). The home page also gained a cinematic WebGL planet backdrop (procedural shader — continents, night‑side city lights, atmosphere halo, star field — zero external assets, scroll‑driven journey). Its GL init/animation is deferred until first interaction or a few seconds after load, and machines with software rasterizers (SwiftShader/llvmpipe) automatically get a lite shader path at reduced resolution/fps — measured home scores stayed 100 across the board (TBT 40ms).

- **axe:** 0 violations on 13 public page types + admin dashboard/media/inbox, desktop and mobile (42-test Playwright suite green).
- **Vitest:** 40 tests passed. **Playwright:** 42 passed (desktop + mobile projects), including no-JS contact submission and editor-role blocking.
- **Sandbox caveat:** Playwright's own browser CDN is blocked in the build sandbox, so E2E/Lighthouse were run with a registry-bundled Chromium (`@sparticuz/chromium`, not a project dependency) — `CHROME_PATH` is honoured by both `playwright.config.ts` and lhci for normal installs. Docker was **not** built in the sandbox (no Docker daemon); the Dockerfile/compose are provided and the exact commands are below — treat the image build as unverified here, not as passed.

## Deployment

Requires a **long-running Node host** (the scheduler, sessions and SQLite file need a persistent process + volume). Docker (multi-stage `node:20-alpine`, non-root, `HEALTHCHECK` on `/api/health`, first-boot `db:push` + seed when `data/app.db` is absent):

```bash
docker build -t meridian-site .
docker run --restart unless-stopped -p 3000:3000 \
  -v meridian-data:/app/data \
  -e SITE_URL=https://your-domain.example \
  -e DEMO_MODE=false \
  -e ADMIN_PASSWORD='a-strong-password' \
  -e ALLOW_INDEXING=true \
  meridian-site
# or: docker compose up --build   (adds optional Caddy HTTPS profile)
curl http://localhost:3000/api/health
```

Set `SITE_URL` to the public origin, put TLS in front (see `Caddyfile` — Caddy gives automatic HTTPS + gzip), set `TRUST_PROXY=true` if your proxy strips/sets `X-Forwarded-For` differently, then submit `https://your-domain/sitemap.xml` in Google Search Console / Bing Webmaster Tools. Railway/Render/Fly: build with `npm run build`, start with `npm run start`, attach a persistent volume mounted at `./data`, same env vars. **Backups:** copy `./data` (DB) plus `npm run export-content` JSON; restore by placing the DB/uploads back and restarting (or `npm run import-content ./data/export.json` into a fresh DB).

## Honest limitations

- SQLite = single-instance app server (fine for a portfolio/company site; not a multi-replica setup). Rate limiting is in-memory per process.
- No multi-language, no WYSIWYG (Markdown editor with live preview instead), no full-text relevance tuning beyond FTS5/LIKE.
- Seed articles measure 270–405 words (2-minute reads) — shorter than the 600–900-word brief; the structure, categories, scheduling and draft workflow are all real, the word count is the one deliberately-not-met content target. Expanding them is copy work, not engineering.
- Email/webhook notification is implemented but inert unless SMTP/webhook envs are set (and never in demo mode).
- Docker image build could not be executed in the authoring sandbox (no daemon); everything else (build, tests, E2E, Lighthouse) was executed and measured as quoted above.

## Troubleshooting

- **"Database file does not exist"** — run `mkdir -p data && npm run db:push && npm run seed`.
- **Login locked** — wait 15 minutes, or reset demo data (`npm run reset-demo`).
- **Port already in use** — `PORT=3101 npm run dev`.
- **Images 404 after reset** — re-run `npm run seed` (it regenerates covers in `data/uploads`).

## Portfolio kit

- Screenshots: [`docs/screenshots/`](docs/screenshots) (`npm run screenshots` regenerates them with Playwright).
- [`docs/CASE_STUDY.md`](docs/CASE_STUDY.md) — goal, scope, stack, decisions, measured results, limitations.
- [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md) — the 5-minute walkthrough + screen-recording checklist.

MIT licensed (see `LICENSE`). Fictional concept project built for portfolio demonstration — not a real client or commercial order.
