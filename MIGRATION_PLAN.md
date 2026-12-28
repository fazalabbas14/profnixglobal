# Profnix Global — Migration Plan & Content Audit

> **Status:** Workspace inspected (`d:\project profinxglobal` was empty at project start). No existing project files were deleted or overwritten.

## 1. Existing Workspace Inspection
- **Directory:** `d:\project profinxglobal`
- **Existing Files:** None (greenfield React + Node.js/Express build).
- **Runtime Detected:** Node.js `v26.13.1`, npm `11.20.0`.
- **Action:** Build a clean monorepo structure with `server/` (Express REST + SSE API) and `client/` (React + Vite frontend).

## 2. Content Migration Inventory (Legacy Website -> New Platform)

Public search discovery indicates Profnix Global (`profnixglobal.com`, with `profnix.org` referenced by the owner for market-data inspiration) operates as a multi-asset financial and digital-asset trading services platform. Below is the separation between **structural content migrated into the new IA** and **proprietary/verified assets required from the website owner** before production launch.

| Section | Included in New Build (Original Copy & Structure) | Owner-Supplied Content Needed Before Launch |
| :--- | :--- | :--- |
| **Brand Identity** | Bespoke geometric emblem (`BrandMark.jsx`), original visual system (White, Deep Navy, Charcoal, Electric Blue, Gold). | Official SVG/PNG logo files, brand guidelines, approved favicon. |
| **Navigation** | Home, Markets, Services, About Us, Insights, FAQ, Contact / Book a Consultation. | Confirm whether a link to an external Client Portal (e.g., trader login) should be added. |
| **Hero & Overview** | Original institutional value proposition, CTAs, live/reference market preview strip. | Confirm approved tagline, key regulated claims, and verified operating metrics (do not publish unverified volume/user stats). |
| **Services & Accounts** | Forex, Precious Metals, Energy Commodities, Global Indices, Shares, Digital Assets; structured account-tier comparison (Standard, Premium, VIP tiers). | Confirm exact live spreads, commissions, minimum deposits, margin/leverage policies, and eligible jurisdictions per tier. |
| **Market Expertise & Advantages** | Original copy covering multi-asset access, transparent data attribution, institutional UX, and security posture. | Confirm specific execution venues, liquidity providers, and custody partners (if publishable). |
| **Testimonials** | Component built and ready with clearly marked placeholder/editorial slots labeled for owner replacement. | Verified, consented client testimonials with attribution permission (or remove section if not permitted by regulator). |
| **Insights & Research** | Filterable insights library with reader drawer covering FX macro, bullion, energy, and digital-asset market structure. | WordPress export (`Tools → Export → All content` XML) or approved editorial team articles, author bios, and publication dates. |
| **FAQ** | Categorized, searchable accordion covering accounts, market-data statuses, onboarding, funding, and security. | Final legal-approved wording for deposit/withdrawal timelines, KYC/AML steps, and fee schedules. |
| **About & Compliance** | Company narrative, governance principles, transparent data-status methodology, London contact listing (`84 Eccleston Square, London, SW1V 1PX` — public listing to verify). | Legal entity name, registration number, **exact regulatory license numbers & jurisdictions**, risk-warning boilerplate, Privacy Policy, Terms of Service, Cookies Policy. |
| **Contact Info** | Publicly listed email (`support@profnixglobal.uk`) & phone (`+44 7536 641612`) marked for verification in `siteContent.js`; consultation booking form backed by Express API. | Confirm final support/sales email recipients, SMTP credentials in `.env`, office hours, and CRM webhook endpoint (if any). |

> **WordPress Export Request (if migrating existing posts/pages):** If there is an existing WordPress admin installation containing proprietary copy, media, FAQs, or blog articles, please export **Tools → Export → All Content (.xml)** and share the approved media folder securely outside of source control. Do **not** paste admin passwords or API keys into chat or commit them to Git.

## 3. Market-Data Architecture & Honesty Policy

No prices are ever hardcoded, simulated, or fabricated. Every instrument returned by the Express backend strictly reports one of the following statuses:

- **`Live`** — Real-time spot/exchange quote received within the freshness window from an active provider (e.g., Binance/CoinGecko for 24/7 crypto, or Twelve Data / Finnhub real-time tier for FX/equities/commodities when configured).
- **`Delayed`** — Quote provided by a delayed feed tier (e.g., 15-minute delayed equities/indices/commodities).
- **`Reference`** — Official daily/end-of-day reference rate (e.g., European Central Bank via Frankfurter for Forex pairs when no intraday API key is configured).
- **`Market Closed`** — Exchange/session is currently closed (weekends/after-hours); last verified close/reference is shown with its exact timestamp.
- **`Unavailable`** — Provider API key not configured or upstream API unreachable; `price` is `null` and the UI displays an honest status message instead of inventing a number.

### Provider Matrix (Backend-Only, via `.env`)
| Asset Class | Default (No Key Required) | Optional Licensed Providers (`.env`) |
| :--- | :--- | :--- |
| **Cryptocurrency** | Binance Public REST + CoinGecko fallback (`Live` / `Delayed`) | Finnhub / Twelve Data |
| **Forex** | Frankfurter / ECB (`Reference` daily rate + history) | Twelve Data (`TWELVE_DATA_API_KEY`), Finnhub (`FINNHUB_API_KEY`) |
| **Precious Metals** | Unavailable until key configured (no fabricated prices) | Twelve Data (`XAU/USD`, `XAG/USD`, `XPT/USD`) |
| **Energy Commodities** | Unavailable until key configured (no fabricated prices) | Twelve Data (`WTI/USD`, `BRENT/USD`, `NATGAS/USD`) |
| **Global Indices** | Unavailable until key configured (no fabricated prices) | Twelve Data / Finnhub |
| **Shares** | Unavailable until key configured (no fabricated prices) | Finnhub (`FINNHUB_API_KEY`) / Twelve Data (`TWELVE_DATA_API_KEY`) |

Real-time updates flow from the Express backend to connected clients via **Server-Sent Events (`GET /api/markets/stream`)** with automatic reconnect, cache TTLs, per-IP rate limiting, and graceful fallback to REST polling if SSE is interrupted by a proxy.

## 4. Target Architecture
- `server/` — Node.js + Express REST API, Helmet security headers, CORS allowlist, rate limiters, Zod request validation, TTL cache, SSE broadcaster, consultation storage (+ optional SMTP email via Nodemailer).
- `client/` — React 18 + Vite SPA, React Router, Recharts historical charts, responsive CSS design-token system (White, Deep Navy, Charcoal, Electric Blue, Gold), accessible semantics, dynamic SEO meta tags.

## 5. Pre-Launch Checklist
1. Supply `.env` values on the production host (licensed market-data keys, `CORS_ORIGIN`, SMTP credentials, optional database URL).
2. Replace owner-flagged copy/assets (official logo, legal entity & regulatory numbers, approved testimonials, final account terms).
3. Run `npm run build` and verify Express serves `client/dist` cleanly behind HTTPS (Nginx/Cloudflare/PaaS).
4. Configure persistent storage (PostgreSQL or managed DB) for consultation submissions if deploying on ephemeral containers.
