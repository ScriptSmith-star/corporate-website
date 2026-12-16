# Demo script — 5-minute walkthrough

> Fictional concept project built for portfolio demonstration — not a real client or commercial order.

**Before you record:** run `npm install && npm run db:push && npm run seed && npm run dev` (or `npm run build && npm run start`), open the site + `/admin/login` in two tabs, and keep this script beside you. Demo logins: admin `admin@meridian-group.example` / `MeridianDemo2026!`, editor `editor@meridian-group.example` / `MeridianEditor2026!`.

| Time | Say / do | Evidence on screen |
|---|---|---|
| 0:00 | "This is a fictional consulting firm — real site, real CMS." Scroll the home page; open the Services mega-menu by keyboard (Tab → Enter/↓), then the mobile menu at phone width. | Header dropdown, mobile full-screen menu, banner disclosure |
| 0:45 | Open a service page, a case study, an insight article. Point out metrics, FAQ accordions, table of contents. | Editorial layout, breadcrumbs + JSON-LD (view-source if you like) |
| 1:30 | Submit the contact form with an empty submit (show friendly validation), then fill it properly and send. | Error summary + inline errors → thanks page with `MSG-…` reference. Caption: *works with JavaScript off, too.* |
| 2:15 | Log in to `/admin`. Point at unread count, drafts, scheduled item, content-health list. | Dashboard |
| 2:45 | Edit a service headline/summary → Save → open the live page in the other tab. Change its slug and visit the old URL. | Live update; old URL 301-redirects |
| 3:30 | Insights → New article: title, Markdown with toolbar + preview, cover from media (note required alt text on upload), SEO panel with character counters + SERP preview. Set **Scheduled** for tomorrow, save, show it does *not* appear publicly; switch to Published and show it in `/insights`, `/feed.xml` and `/sitemap.xml`. | Editor, SEO panel, RSS/sitemap XML |
| 4:15 | Inbox: open the `MSG-…` from step 1:30, add a note, assign, mark replied. Export CSV. Open the Audit log. | Inbox detail, audit trail |
| 4:45 | Wrap up: export content JSON; mention Lighthouse/axe numbers (Home 97/100/100/100, axe zero violations, 40 unit + 42 E2E tests). Reset demo data for the next viewer. | Export download, dashboard reset button |

**Recording checklist (screen capture / GIF):** 1440×900 desktop first pass, then a 20-second phone-width (390px) segment for the mobile menu + contact form; cursor highlight on; narrate the numbers only if they are on screen (they are, in the README table); end on the fictional-project disclosure in the footer — it is part of the deliverable, not fine print to hide.

> Fictional concept project built for portfolio demonstration — not a real client or commercial order.
