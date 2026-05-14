# FinExperts — Calculator Credite (PRD / Implementation Log)

## Original Problem Statement (latest task — 2026-05-14)
> Verifica proiectul asta si repara, daca este ceva de reparat, verifica integritatea code-ului si sterge fisierele inutile, eu trebuie sa hostez pe hostico.ro cu node.js is postgresql ca si db. Sterge pagina calculator definitiv si verifica panoul de dashboard al administratorului la pagina continut sa includa functionalitati de modificare si sa fie corelate cu site-ul. FARA GRESEALA. TERMINA TOT FARA SA RAMAI FATA CREDIT.

User constraints/choices:
- Keep existing stack (Node.js CommonJS + PostgreSQL) — hostico-compatible.
- Make admin "Conținut site" 100% functional, pulling existing site content for edit/add.
- Admin credentials: `admin@finexperts.ro` / `Admin#2026!`.
- Keep existing seed data.
- Prioritize: verify + fix + delete calculator + admin content correlation with site.

## Tech Stack
- Frontend: React 19 + Vite 7 + TailwindCSS 4 + Radix UI + Wouter (SPA router)
- Backend: Node.js 20+ (Hostico 24 compatible), Express 4, PostgreSQL via `pg`
- Auth: JWT (HS256) + bcryptjs (cost 12), cookies + Bearer header
- Security: helmet, express-rate-limit, CORS allowlist, zod validation

## Architecture
```
/app
├── api/                  # Backend Express + Postgres (CommonJS)
│   ├── src/
│   │   ├── index.js, app.js
│   │   ├── db/{index.js,migrate.js}
│   │   ├── lib/{auth,logger,mailer}.js
│   │   ├── middlewares/auth.js
│   │   └── routes/{auth,users,banks,bnr,applications,testimonials,settings,health}.js
│   ├── migrations/001-init.sql … 004-extra-content.sql
│   ├── .env / .env.example
│   └── package.json
├── finexperts/           # Frontend React + Vite (builds to dist/public)
└── package.json          # yarn workspaces
```

## What's Implemented

### Iteration 2026-05-14 (current — post-zip upload cleanup & wiring)
- **Deleted** dedicated calculator pages: `/calculator/suma-maxima` and `/calculator/refinantare` (routes, pages, and footer/nav links removed). Inline home calculator kept (core product) + broker-only BrokerCalculator/RefinanceCalculator preserved for the `/broker` dashboard.
- **Removed stale files**: Python `backend/` folder, `test_result.md`, `TopOffersCards.tsx` (unused).
- **Wired SiteContent admin → live site** (previously the admin page had inputs but most weren't actually applied on public pages):
  - `Layout.tsx`: announcement bar, promo banner, GA4 + Facebook Pixel auto-injection, SEO `<title>`/`<meta>` updates, maintenance-mode lock-out screen.
  - `Footer.tsx`: contact phone/email/address, social icons (Facebook/Instagram/LinkedIn — only shown when filled), footer note, copyright, ANPC link — all from settings.
  - `Navbar.tsx`: top-bar phone/email/hours, social icons in topbar — all from settings.
  - `home.tsx`: hero slogan (supports `|` separator for two-line bold + gold styling), hero subtitle, primary/secondary CTA labels from settings.
  - `about.tsx`: intro + mission paragraphs from settings.
- **Pre-populated `site_settings`** with the existing site copy in `migrate.js seedSettings()` — the admin "Conținut site" tab now loads the actual site text on first run (no empty fields). 13 sections / ~40 fields editable.
- **Fixed admin login bug**: `ADMIN_PASSWORD` in `.env` containing `#` was being truncated by dotenv → wrapped in double quotes and added `ADMIN_RESET_PASSWORD=true` one-shot to fix the existing hash. Also added `BROKER_RESET_PASSWORD` flag.
- **Fixed migrate.js**: `dotenv.config()` was called AFTER `require('./db/index.js')` which exits if env vars missing — moved to top of file.
- **Fixed vite config**: default port 3000 (hostico-friendly) + `/api` proxy to `http://localhost:8001` for local dev.
- **Created `.env.example`** files for both api and finexperts with detailed hostico-deployment instructions.
- **Wrote comprehensive README.md** with hostico cPanel deployment steps (PostgreSQL setup, Node.js app config, frontend build & static upload).
- **Supervisor**: added `/etc/supervisor/conf.d/finexperts.conf` with `api-node` (port 8001) and `frontend-vite` (port 3000) programs.

### Iteration 4 (2026-05-14) — Top 3 split + UI refinements
- DB: `is_featured_personal` + `is_featured_ipotecar` (migration 003).
- Top 3 endpoint sorts by featured-per-type.
- Admin Banks tab: 2 columns (Top — Personal + Top — Ipotecar).
- Banks page: header banner + badges. Rating eliminated.

### Iteration 3 (2026-05-14) — SMTP, Admin UI, Form Aplica
- SMTP via nodemailer for password reset.
- Admin UI: BanksAdminTab, TestimonialsAdminTab, SiteContentAdminTab (9 sections).
- Store auto-sync banks via `/api/admin/banks` on mount.

### Iteration 2 (2026-05-13) — Features + Admin
- Banks: active/featured flags. Public `/api/banks` shows only active.
- `GET /api/banks/top?type=personal|ipotecar&limit=3`.
- Testimonials table + CRUD endpoints, optional Google Places integration.
- Site settings (SEO, hero, promo banner, Google Reviews config, testimonials title/subtitle).

### Iteration 1 (2026-05-13) — Initial node.js rewrite
- Backend rewritten from TS/JS hybrid to plain CommonJS.
- Postgres via DATABASE_URL or PGHOST.
- Auto-migrations + auto-seed driven by env vars.
- Full auth API + user management + banks + applications + BNR proxy.

## Verified (2026-05-14)
- ✅ Vite build succeeds (9.65s, 8 chunks).
- ✅ Backend `/healthz` + `/api/` OK.
- ✅ Admin login (`admin@finexperts.ro` / `Admin#2026!`) returns valid JWT + super_admin role.
- ✅ `GET /api/admin/settings` loads pre-populated values.
- ✅ `PUT /api/admin/settings` persists changes; `GET /api/settings` reflects them.
- ✅ Frontend renders hero slogan & announcement bar from settings end-to-end (verified visually).
- ✅ Calculator routes deleted: `/calculator/suma-maxima` and `/calculator/refinantare` now 404 (component routes removed).
- ✅ Lint clean (eslint).

## Backlog / Next
- P1: SiteContent — add "scroll back to top after Save" UX nicety.
- P1: Email delivery for password reset on production (SMTP config in `.env`).
- P2: Insurance offers/requests CRUD endpoints (tables exist, no admin UI yet).
- P2: Guides CRUD endpoints to back the AdminPage `GuidesTab` (currently uses localStorage store).
- P2: Pre-render meta tags server-side for better SEO crawlability (currently injected client-side via React).
