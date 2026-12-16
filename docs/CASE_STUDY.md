# Case study — Meridian Consulting Group website + CMS

> Fictional concept project built for portfolio demonstration — not a real client or commercial order.

## Goal

Build a production-quality, multi-page corporate website for a fictional management-consulting firm **and** the secure CMS that lets non-technical staff run it — fully functional end-to-end (content edits go live, contact messages land in an inbox, scheduled posts publish themselves), fast, accessible and SEO-ready, with zero visible errors.

## Scope delivered

- **Public site (15+ route types):** home, about, services index + 5 service pages, case-studies index + 6 cases, insights with category/tag/search filters + pagination, article pages with TOC/author box/related posts, team + profiles, careers + job pages (JSON-LD JobPosting), contact (JS + no-JS), thanks page, site search (FTS5), privacy/terms, RSS, dynamic sitemap/robots, token previews, custom 404 with redirect lookup.
- **Admin/CMS at `/admin`:** Argon2id login with lockout, DB sessions, admin/editor role matrix enforced in every action, dashboard with content-health checks, generic CRUD for 7 content types (search/filter/bulk/duplicate/reorder/revisions), Markdown editor (toolbar, live sanitised preview, autosave drafts), SEO panel with SERP preview, signed preview links, media library (magic-byte validation, required alt text, usage tracking, variants via sharp), inbox (notes, assignment, mailto reply, CSV export), settings/redirects/users/audit/export-import, demo-mode locks and one-click reset.
- **Seed content:** 5 services, 6 fictional cases, 9 articles (8 published, 1 scheduled, 1 draft), 8 team members, testimonials, 4 jobs, generated abstract cover images and initial avatars — all written for real, no lorem ipsum.

## Stack & key decisions

| Area | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router, React 19, TS strict | Server Components keep public JS tiny; Server Actions make the no-JS contact form trivially progressive |
| DB | SQLite via Drizzle + `@libsql/client`, FTS5 | Zero-config local/Turso-compatible; file DB in `./data` with a volume in Docker |
| Auth | Own implementation (Argon2id, hashed DB sessions) | No external service; full control over lockout/rotation/revocation semantics |
| Markdown | unified + rehype-sanitize allow-list, `allowDangerousHtml:false` | XSS corpus is a test, not a hope |
| Images | sharp → strip EXIF, WebP variants, random names | Upload safety + performance without a CDN |
| Fonts | Self-hosted Inter + Fraunces variable | No third-party requests (also keeps Lighthouse clean) |
| Scheduling | `instrumentation.ts` 60s job on `globalThis` | HMR-safe singleton; revalidates tags when scheduled content goes live |

## Measured results (production build, this sandbox)

- **Lighthouse mobile, median of 3 (re‑measured 2026‑12‑16 after the smoothness/security round):** Home P100/A100/BP100/SEO100 (LCP 0.9s, CLS 0.012, TBT 40ms); Service P100/100/100/100 (LCP 0.9s, CLS 0.05, TBT 120ms); Post P100/100/100/100 (LCP 1.1s, CLS 0.024, TBT 40ms). All brief targets met or beaten (P≥92, A≥95, BP≥95, SEO≥98, LCP<2.3s, TBT<150ms; CLS ≤0.05). `npm audit`: 0 vulnerabilities (was 31).
- **axe:** 0 violations (wcag2a/aa/22aa) on 13 public page types + admin dashboard/media/inbox, desktop + mobile.
- **Tests:** 40 Vitest (incl. temp-SQLite integration: visibility, FTS, revisions, slug redirects) + 42 Playwright (rendering, axe, console-clean, contact with/without JS, admin flows, editor blocking) — all passing.
- **Bundle:** First Load JS shared 103 kB; Home 106 kB, Service 106 kB, Post 107 kB (Next build output).
- Browser caveat: the sandbox blocks Playwright's browser CDN, so tests ran on a registry-bundled Chromium via `CHROME_PATH`; Docker could not be built here (no daemon) and is documented, not claimed as verified.

## Limitations (honest)

- Seed articles are 270–405 words vs the 600–900-word brief — structure/workflow real, word count short.
- SQLite single-instance; in-memory rate limiting; no i18n; Markdown (not WYSIWYG) editing.
- Temporary passwords for new users are delivered via a one-time redirect message (demo mode disables user management entirely; production hardening would use an invite-email flow).
- Email/webhook notification implemented but inert without SMTP/webhook envs (and disabled in demo mode).

## What I'd do next

1. Expand seed articles to full length with commissioned-style long-form pieces and reviewer sign-off in the CMS.
2. Invite-email user onboarding + passkey (WebAuthn) login for admins.
3. Edge-cache static pages with `stale-while-revalidate` tuning + image CDN variant negotiation (`Accept: image/webp`) at the media route.
4. Analytics-free, privacy-first search quality pass (synonym handling, click feedback in Search Console).
5. CI: run Playwright/Lighthouse/Docker build on every PR (screenshots script already produces the portfolio kit).

> Fictional concept project built for portfolio demonstration — not a real client or commercial order.
