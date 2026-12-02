# THIRUFX — Professional Trading Workstation & Ecosystem

An all-in-one professional trading ecosystem combining high-speed browser-based multi-timeframe charting, institutional order flow analytics, interactive drawing tools, automated trade performance journaling, proprietary indicators, and a structured trader education academy.

Built with Next.js 14, TypeScript, and Tailwind CSS following the precision design guidelines of `ZEUS_WEBSITE_DESIGN_RULES.md`.

---

## 1. Product Architecture

### Public Website
- `/` — Homepage with interactive terminal preview, drawing tools, platform architecture, comparison matrix, pricing preview, and interactive FAQ.
- `/features` — Filterable capability directory (Charting, Journal, Indicators, Calculators, AI).
- `/terminal` — Terminal product overview and architecture.
- `/indicators` — Proprietary Pine Script v5 / MQL5 indicators library with copy-to-clipboard code snippets.
- `/journal` — Performance journal methodology and equity statistics.
- `/tools` — Suite of live interactive trading calculators (Position size, pip value, margin, compounding, drawdown asymmetry).
- `/education` — Academy curriculum and learning paths.
- `/courses` — Mastery course catalog with syllabi and active enrollments.
- `/community` — Trader collaboration overview.
- `/pricing` — Transparent membership tiers (Free Explorer, Pro Elite Trader, Institutional Desk).
- `/blog` — Market intelligence and quantitative risk articles.
- `/about` — Platform philosophy and engineering principles.
- `/contact` — Support and institutional desk inquiries form.
- `/faq` — Detailed interactive FAQ.
- `/docs` — Comprehensive technical architecture manual.
- `/login` & `/register` — Authentication interface with role persistence.

### Authenticated Trader Portal
- `/dashboard` — Master trader overview with simulated equity, win rate, active positions, and market pulse.
- `/dashboard/terminal` — TradingView-grade interactive multi-timeframe terminal:
  - Candlestick, Heikin-Ashi, Line, and Area charts.
  - Multi-timeframe controls (1m, 5m, 15m, 1h, 4h, 1D).
  - Indicators: EMA 9, EMA 21, Volume Profile, and RSI (14).
  - Interactive Drawing Tools: Trendline, Horizontal Support/Resistance ray, Fibonacci Retracement, Long/Short Risk:Reward box, and Order Block zone.
  - Interactive crosshair with dual-axis continuous price and timestamp readouts.
  - Depth of Market (DOM) bid/ask spread ladders and live Time & Sales tape.
  - Paper order execution ticket (BUY/SELL, Market/Limit/Stop, lot sizing, SL/TP pips, risk % calculation).
  - Active positions table with live floating P&L and 1-click position closure.
- `/dashboard/watchlist` — Live multi-asset watchlist with categories (Forex, Crypto, Commodities, Indices) and 1-click chart switching.
- `/dashboard/journal` — Performance journal with manual trade logger modal, CSV export/import, and session filtering.
- `/dashboard/analytics` — Statistical analytics: Win rate, Profit factor, Avg Win/Loss, Max Drawdown, Equity curve chart, and Session win rate distributions.
- `/dashboard/playbooks` — Systematized trading playbooks with entry checklists and strict invalidation criteria.
- `/dashboard/calendar` — Macro economic calendar with High/Medium impact filters and catalyst forecasts.
- `/dashboard/tools` — Interactive position size calculator, pip converter, margin requirement calculator, and drawdown recovery matrix.
- `/dashboard/education` — LMS student portal with video masterclass player and module syllabus checklist.
- `/dashboard/library` — PDF blueprint library with direct download actions.
- `/dashboard/sessions` — 24-hour global market session clock (Sydney, Tokyo, London, New York) with live overlap detector.
- `/dashboard/indicators` — Direct indicator code viewer and instant terminal testing.
- `/dashboard/scripts` — Verified community scripts and strategy marketplace.
- `/dashboard/community` — Social trading ideas stream with upvoting, bias badges, and comments.
- `/dashboard/leaderboard` — Performance leaderboards ranked by Sharpe ratio.
- `/dashboard/rewards` — Gamified XP, daily streaks, weekly quest missions, and perk redemption.
- `/dashboard/profile` — Trader profile with badge showcase.
- `/dashboard/settings` — Appearance themes, audio alert toggles, and developer API keys.
- `/dashboard/billing` — Plan management and invoice records.

### Admin Control Plane
- `/admin` — Control plane overview with registered users, active MRR, live simulation sessions, and operational logs.
- `/admin/users` — User management with RBAC role switches (Visitor, Free, Pro, Admin) and account moderation/ban controls.
- `/admin/subscriptions` — Subscription lifecycle and churn tracking.
- `/admin/payments` — Gateway transaction ledger.
- `/admin/courses` — Course creation and syllabus editor.
- `/admin/sessions` — Live coaching and webinar scheduler.
- `/admin/blog` — Blog content management system.
- `/admin/indicators` — Proprietary indicator release and tier access control.
- `/admin/scripts` — Script approval queue and security audit controls.
- `/admin/community` — Forum moderation and spam removal console.
- `/admin/rewards` — Quest missions and XP configuration.
- `/admin/support` — Support ticket resolution console.
- `/admin/analytics` — Platform telemetry, tick latency, and throughput monitors.
- `/admin/settings` — Global maintenance gates and audit trail.

### Integrated THIRU AI Assistant
- Embedded floating co-pilot accessible across all portal screens.
- Context-aware intelligence for trade risk calculations, journal performance audits, and Pine Script syntax generation.

### Backend APIs & Cloudflare Worker (`backend-worker/`)
- `backend-worker/` — Production Cloudflare Worker + Cloudflare D1 serverless backend:
  - PBKDF2-SHA256 authentication, HMAC-SHA256 signed session tokens, and server-enforced RBAC (`/api/auth/*`, `/api/admin/*`).
  - Hashed Developer API Key management (`/api/keys`, `/api/keys/revoke`, `/api/keys/verify`).
  - Cloud sync for Journal entries & screenshots (`/api/journal`), Chart Drawings (`/api/drawings`), Watchlists (`/api/watchlists`), Paper Positions/Orders (`/api/paper`), and Price Alerts (`/api/alerts`).
  - Server-side AI proxy (`/api/ai`) with `OPENAI_API_KEY` / `GEMINI_API_KEY` Worker secret support and deterministic fallback when unconfigured.
- When `NEXT_PUBLIC_API_BASE_URL` is not configured, the static export gracefully falls back to `localStorage` and browser WebCrypto.

### CI/CD Deployment (`.github/workflows/deploy.yml`)
Configure GitHub repository secrets for automated Cloudflare Pages deployment on push to `main`:
- `CLOUDFLARE_API_TOKEN` — Cloudflare API token with Pages Edit (+ Workers/D1 Edit if deploying `backend-worker/`)
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare Account ID
- Optional Variable: `NEXT_PUBLIC_API_BASE_URL` — Deployed `backend-worker` URL

```bash
# Build static export & generate deploy_ready/ (rewriting _next -> next_assets)
npm run build
npm run prepare:deploy

# Run unit & Worker D1 integration tests
npm test
```

---

## 2. Design System & Tokens
- **Theme**: Near-black OLED Obsidian (`#08080a`), dark panels (`#0e0e12`, `#14141a`), hairline borders (`rgba(243, 241, 234, 0.12)`).
- **Accent**: Signal Red (`#ff3b1d`), warm text (`#f3f1ea`), muted text (`#9a998f`).
- **Trading Colors**: Up profit green (`#2fd38a`), Down loss red (`#ff4d3a`), Warning amber (`#ffd27a`), Info blue (`#6aa8ff`).
- **Typography**: Anton display uppercase headings, Onest / Inter UI, JetBrains Mono numbers with `tabular-nums lining-nums`.

---

## 3. Quickstart & Installation

```bash
# 1. Install dependencies
npm install

# 2. Build for production
npm run build

# 3. Start production server
npm run start
```
Default local port: `http://localhost:3000`

---

## 4. Access Control & RBAC
Admin access (`/admin/*`) is enforced server-side via the Cloudflare Worker + D1 backend (`role === "admin"` verified from HMAC-SHA256 session tokens). Client-side admin privilege bypass is disabled.
