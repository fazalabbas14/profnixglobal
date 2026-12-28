# Profnix Global — Multi-Asset Financial Services Platform

A redesigned, institutional-grade financial-services website and live market dashboard built with **React (Vite)** on the frontend and **Node.js / Express** on the backend.

> **Before Launch:** Review [MIGRATION_PLAN.md](./MIGRATION_PLAN.md) for the list of owner-supplied content (official logo assets, legal entity & regulatory license numbers, verified testimonials, final account schedules, and optional WordPress XML export).

---

## Key Features

- **Visual Identity:** Crisp architectural White, Deep Navy (`#071426`), Charcoal (`#1E293B`), Electric Blue (`#1668FF`), and refined Gold (`#C59B43`) palette with `Schibsted Grotesk`, `Manrope`, and `IBM Plex Mono` (`tabular-nums`).
- **Complete Navigation & Pages:** Home, Live Markets Dashboard, Market Detail Pages (`/markets/:symbol`), Services & Account Tiers, About Us, Insights & Research, Searchable FAQ, and Contact / Book a Consultation.
- **Zero-Fabrication Market Data Engine:**
  - Real-time streaming from Express to React via **Server-Sent Events (`GET /api/markets/stream`)** with automatic reconnect and REST polling fallback.
  - Every instrument strictly reports its verified status: **`Live`**, **`Delayed`**, **`Reference`**, **`Market Closed`**, or **`Unavailable`**, alongside the upstream source name and exact UTC timestamp.
  - Zero fake/hardcoded prices. Instruments requiring licensed API keys display `Unavailable` with instructions until `.env` is configured.
- **Interactive Markets Desk:** Category tabs (Forex, Precious Metals, Energy, Indices, Shares, Crypto), live search, status filter, sortable columns, quick detail modal with Recharts historical area charts (`1D / 7D / 30D / 90D`), and full SEO detail routes.
- **Security & Resilience:**
  - All API keys, base URLs, and SMTP secrets remain strictly on the Node.js backend via `.env`.
  - Helmet security headers, configurable CORS allowlist, per-IP rate limiting, Zod request validation, honeypot spam protection, TTL caching, upstream request timeouts, and graceful fallback when providers fail.
- **SEO & Accessibility:** Semantic HTML landmarks, skip-to-content link, keyboard-navigable table rows and modals, dynamic per-route `<title>` & `<meta name="description">`, Open Graph tags, `robots.txt`, and `FinancialService` JSON-LD schema.

---

## Project Structure

```text
profnix-global/
├── .env.example                 # Template for backend secrets & API configuration
├── .gitignore                   # Excludes .env, node_modules, dist, logs, submissions
├── MIGRATION_PLAN.md            # Content audit & legacy-to-new migration checklist
├── package.json                 # Root orchestration scripts
├── scripts/dev.mjs              # Concurrent dev launcher (Express + Vite)
├── server/                      # Node.js / Express API
│   └── src/
│       ├── index.js             # App entry, Helmet, CORS, rate limits, static SPA in prod
│       ├── config/env.js        # Validated environment config
│       ├── data/instruments.js  # Instrument metadata catalog (NO prices)
│       ├── middleware/          # Rate limiters & error handling
│       ├── routes/              # /api/health, /api/markets, /api/contact
│       └── services/
│           ├── cache.js         # In-memory TTL cache
│           ├── marketHours.js   # Session-aware market open/close checks
│           ├── marketService.js # Aggregator, honesty rules & SSE broadcaster
│           ├── consultationStore.js # JSONL persistence + optional SMTP via Nodemailer
│           └── providers/       # Binance, CoinGecko, Frankfurter (ECB), Twelve Data, Finnhub
└── client/                      # React 18 + Vite Frontend
    ├── public/                  # favicon.svg, robots.txt
    └── src/
        ├── components/          # layout, ui, markets (dashboard, charts, modal), forms
        ├── hooks/               # useMarkets (SSE + polling), useSeo
        ├── pages/               # Home, Markets, MarketDetail, Services, About, Insights, FAQ, Contact
        ├── styles/              # tokens.css & global.css
        ├── data/siteContent.js  # Original copy & owner-verification placeholders
        └── utils/format.js      # Tabular formatters & UTC timestamps
```

---

## Quick Start (Local Development)

### Prerequisites
- Node.js **18.18+** (tested on Node.js 26)
- npm **9+**

### 1. Install dependencies
```bash
npm run install:all
```

### 2. Configure environment variables
Copy `.env.example` to `.env` in the project root:
```bash
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Out of the box (with zero paid API keys), the backend connects to:
- **Binance Public Spot API** (fallback: **CoinGecko**) → Cryptocurrency pairs (`Live` / `Delayed`)
- **Frankfurter (European Central Bank)** → Forex pairs (`Reference` daily fixing + historical rates)

To unlock **real-time / delayed Forex, Precious Metals, Energy Commodities, Indices, and Shares**, add licensed keys inside `.env` (never prefix them with `VITE_`):
- `TWELVE_DATA_API_KEY=...` (`TWELVE_DATA_TIER=delayed` or `live` depending on your plan)
- `FINNHUB_API_KEY=...` (`FINNHUB_TIER=delayed` or `live` depending on your plan)

### 3. Run development servers
```bash
npm run dev
```
- **Frontend (Vite):** http://localhost:5173 (proxies `/api/*` → `http://localhost:5000`)
- **Backend (Express):** http://localhost:5000

You can also run them separately:
```bash
npm run dev:server
npm run dev:client
```

---

## REST & Streaming API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status, uptime, and sanitized provider health |
| `GET` | `/api/markets` | Snapshot of all instruments (supports `?category=` and `?search=`) |
| `GET` | `/api/markets/stream` | **Server-Sent Events** real-time snapshot stream with keep-alive heartbeats |
| `GET` | `/api/markets/status` | Provider readiness & connected SSE client count |
| `GET` | `/api/markets/:symbol` | Single instrument quote & metadata (e.g., `/api/markets/BTC-USD`) |
| `GET` | `/api/markets/:symbol/history?range=7d` | Historical series (`1d`, `7d`, `30d`, `90d`) |
| `POST` | `/api/contact` | Validated consultation form submission (Zod + honeypot + rate limit) |

---

## Production Build & Deployment

1. **Build the React frontend:**
   ```bash
   npm run build
   ```
   Output is generated in `client/dist/`.

2. **Configure Hostinger SMTP for the consultation form:**

   Copy `.env.example` to `.env` in the project root, then set the email values:

   ```env
   SMTP_HOST=smtp.hostinger.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=support@profnixglobal.uk
   SMTP_PASS=your_hostinger_mailbox_password
   SMTP_FROM="Profnix Global <support@profnixglobal.uk>"
   CONTACT_RECIPIENT_EMAIL=support@profnixglobal.uk
   ```

   `SMTP_USER` is the full mailbox address. `SMTP_PASS` is the password for the
   `support@profnixglobal.uk` mailbox in Hostinger Business Email. It is not your
   Hostinger hPanel account password. Add the mailbox password only to the local
   `.env` file or your production host's encrypted environment-variable settings;
   never commit `.env` or place the password in frontend/client code.

   Hostinger's SMTP service normally uses `smtp.hostinger.com` on port `465` with
   SSL (`SMTP_SECURE=true`). If your Hostinger dashboard displays a different
   SMTP host or port, use the values shown there.

3. **Set the remaining production environment variables on your host:**
   ```env
   NODE_ENV=production
   PORT=5000
   CORS_ORIGIN=https://yourdomain.com
   TRUST_PROXY=true
   TWELVE_DATA_API_KEY=your_key
   FINNHUB_API_KEY=your_key
   ```

4. **Start the Express server** (serves both `/api/*` and the built `client/dist` SPA):
   ```bash
   npm start
   ```

5. **Test a submission:** Open the Contact page, submit the form, and confirm that
   `support@profnixglobal.uk` receives an email containing the reference ID,
   submitter details, topic, preferred contact window, and message. The email's
   Reply-To address is the submitter's email address.

6. **Database note:** Consultation submissions default to a gitignored JSONL file (`server/data/submissions.jsonl`). For multi-instance or ephemeral container hosting, replace `server/src/services/consultationStore.js` with your PostgreSQL/CRM adapter using `DATABASE_URL`.
7. **TLS / Reverse Proxy:** Terminate HTTPS in front of Express (Nginx, Cloudflare, Caddy, or managed PaaS) and ensure proxy buffering is disabled for `/api/markets/stream` (`X-Accel-Buffering: no` is already sent by Express).
