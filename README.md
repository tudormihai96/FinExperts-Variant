# FinExperts — Calculator Credite

Stack: **Node.js 20+ (CommonJS) · Express · PostgreSQL · React 19 + Vite (build static)**.
Designed for shared hosting like **hostico.ro** with Node.js + PostgreSQL.

## Repository layout

```
/app
├── api/          # Backend Express (CommonJS, no build step) — entry: src/index.js
│   ├── src/
│   ├── migrations/   # *.sql applied in order on each start (idempotent)
│   ├── .env          # secrets, DB URL, admin credentials (NOT in git)
│   └── package.json
├── finexperts/   # Frontend React + Vite (builds to finexperts/dist/public)
│   ├── src/
│   ├── public/
│   ├── .env          # VITE_API_BASE_URL  (empty for same-origin)
│   ├── .htaccess     # SPA fallback + headers for cPanel
│   └── package.json
├── memory/
└── package.json  # workspaces orchestrator (`install:all`, `build`, `start`)
```

## Local development (Linux/macOS)

```bash
# 1) Install Postgres locally then create DB+user
sudo -u postgres psql -c "CREATE USER finexperts WITH PASSWORD 'finexperts_pass';"
sudo -u postgres psql -c "CREATE DATABASE finexperts OWNER finexperts;"

# 2) Create env files (templates provided)
cp api/.env.example api/.env                   # fill DATABASE_URL, JWT_SECRET, etc.
cp finexperts/.env.example finexperts/.env     # leave VITE_API_BASE_URL empty for proxy

# 3) Install deps
yarn install --cwd api
yarn install --cwd finexperts

# 4) Migrate + seed (idempotent)
node api/src/db/migrate.js

# 5) Run
node api/src/index.js          # backend on http://localhost:8001
PORT=3000 node finexperts/node_modules/.bin/vite --config finexperts/vite.config.ts \
  --host 0.0.0.0               # frontend on http://localhost:3000 (proxies /api → 8001)
```

Default admin: `admin@finexperts.ro` / `Admin#2026!` (see `api/.env`).

## Hostico.ro deployment (Node.js 24 + PostgreSQL)

### 1. PostgreSQL (cPanel → PostgreSQL Databases)
- Create database (e.g. `xxx_finexperts`).
- Create user with strong password.
- Add user to database with **ALL PRIVILEGES**.
- Note the DB hostname (usually `127.0.0.1`) and port (`5432`).

### 2. Upload code
Upload the whole repo to `/home/USER/finexperts/` (or your preferred path) — **do NOT upload `node_modules/` or `dist/`**.

### 3. Configure backend env
Edit `api/.env`:
```env
NODE_ENV=production
PORT=  # leave empty — Hostico sets it via PASSENGER/Node app config
DATABASE_URL=postgres://CPANELUSER:STRONGPASS@127.0.0.1:5432/CPANELUSER_finexperts
JWT_SECRET=GENERATE_WITH_node_e_console_log_require_crypto_randomBytes_48_toString_hex
ADMIN_EMAIL=admin@finexperts.ro
ADMIN_PASSWORD="Admin#2026!"
BROKER_DEFAULT_PASSWORD="Broker#2026!"
CORS_ORIGINS=https://finexperts.ro,https://www.finexperts.ro
COOKIE_SECURE=true
APP_PUBLIC_URL=https://finexperts.ro
SMTP_HOST=mail.finexperts.ro
SMTP_PORT=465
SMTP_USER=office@finexperts.ro
SMTP_PASS=YOUR_MAIL_PASSWORD
SMTP_FROM=office@finexperts.ro
```

**IMPORTANT**: passwords with `#` MUST be wrapped in double quotes (otherwise dotenv treats `#` as comment).

### 4. Install dependencies (via cPanel terminal or SSH)
```bash
cd ~/finexperts
yarn install --cwd api          # or: npm install --prefix api
yarn install --cwd finexperts   # or: npm install --prefix finexperts
```

### 5. Build the frontend
```bash
cd ~/finexperts/finexperts
yarn build                     # outputs to ./dist/public
```

### 6. Configure Node.js app in cPanel
- **Setup Node.js App** → Create application
- **Node version**: 20 or 24
- **Application root**: `/home/USER/finexperts/api`
- **Application URL**: `https://api.finexperts.ro` (or `/api` proxied via main domain)
- **Application startup file**: `src/index.js`
- Save → click "Run NPM Install" if not done already
- Click **START APP**

### 7. Serve static frontend (cPanel)
Upload contents of `finexperts/dist/public/` + the included `.htaccess` to `public_html/`.

The `.htaccess` enables SPA fallback (`*` → `index.html`) and proxies `/api/` to the Node app via `mod_proxy` (if available) — or you can use a sub-domain `api.finexperts.ro` for the API and set `VITE_API_BASE_URL=https://api.finexperts.ro` before building the frontend.

### 8. First login
Open `https://finexperts.ro/login` and sign in with the admin credentials. Migrations & seed are applied automatically on first start.

## Admin panel — "Conținut site" tab

The admin (route `/admin`) allows live editing of:
- Identity, SEO meta, Hero copy (slogan/subtitle/CTAs)
- Announcement bar (top of every page)
- Promo banner (between announcement and navbar)
- About page intro/mission
- Contact info (phone, email, address, hours)
- Social links (only shown if filled)
- Footer copyright / note / ANPC / SOL links
- Analytics: GA4 Measurement ID, Facebook Pixel ID
- Chat widget custom HTML/JS
- IRCC value displayed on dashboard
- Maintenance mode (locks public site to a maintenance message)
- New registrations toggle

Changes are saved to the `site_settings` table (single row `id='main'`) via `PUT /api/admin/settings` and reflected on the public site immediately (5-min localStorage cache; clear via "Reload" button or hard refresh).

## Useful endpoints

- `GET /healthz` — liveness
- `GET /api/` — endpoint index
- `POST /api/auth/login` — JWT + httpOnly cookie
- `GET /api/banks` — public list
- `GET /api/settings` — public-safe settings (no API keys)
- `GET /api/admin/settings` — full settings (auth required, super_admin)
- `PUT /api/admin/settings` — patch settings
- `GET /api/testimonials` — public, published only
- `POST /api/applications` — public submission
- `GET /api/bnr-rate` — BNR EUR/RON live rate (1h cache)

## Tech & security
- bcryptjs cost 12 · JWT HS256 (8h) · httpOnly+Secure cookies · CORS allowlist
- helmet · express-rate-limit (global 300/min, auth 20/15min)
- zod input validation on every endpoint
- parameterized SQL queries (no string interpolation)
- ASF/GDPR-compliant cookie consent banner with granular categories
