# Third-Party Services & Data Sources

1. **BiQuote Market Data (`https://biquote.io`)**
   - Primary real-time L1 quote stream via SignalR (`/hubs/tick`) and historical OHLC REST endpoints (`/api/{symbol}/ohlc`, `/api/latest`, `/api/symbols`).
   - All quotes are indicative L1 feeds; no fabricated Level 2 depth or synthetic ticks are generated when disconnected.

2. **Binance Public REST API**
   - Secondary crypto OHLC fallback in `market-data-service.ts` when BiQuote historical bars are unavailable for crypto pairs.

3. **Cloudflare Worker & D1 (`https://thirufx-api.thirufxx.workers.dev`)**
   - Hosts authentication (`/api/auth/*`), trading journal sync (`/api/journal`), chart drawings (`/api/drawings`), watchlists (`/api/watchlists`), paper trading state (`/api/paper`), and alerts (`/api/alerts`).

4. **Lightweight Charts v5 (`lightweight-charts`)**
   - Client-side HTML5 Canvas charting library used on `/terminal` and `/dashboard/terminal` only (not loaded on `/`).
