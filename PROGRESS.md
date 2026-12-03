# THIRUFX Rebuild & Verification Progress

## Phase 0 — Audit & Rollback
- [x] Reproduced live `https://thirufx.site` navigation failure via Playwright (`InteractiveChartEngine` + `PlatformContext` `startTransition` contention blocked `<Link>` `history.pushState` on `/` and `/terminal`).
- [x] Verified live Worker health (`https://thirufx-api.thirufxx.workers.dev/api/health` -> HTTP 200, `d1Bound: true`).
- [x] Documented `docs/audit.md` and `docs/rollback.md`.

## Phase 1 — Routing Repair
- [x] Enabled `trailingSlash: true` in `next.config.mjs`.
- [x] Added missing routes: `/products`, `/privacy`, `/terms`, `/risk-disclaimer`, `/cookies`, `/dashboard/notifications`, and `not-found.tsx` (`404.html`).
- [x] Removed `startTransition` contention in `PlatformContext.tsx` and `InteractiveChartEngine.tsx` so `<Link>` navigation works on all pages including `/terminal` and `/dashboard/terminal`.
- [x] Created `scripts/route-matrix.mjs` and generated `docs/proof/routes/`.

## Phase 2 — Clean Homepage Redesign (`/`)
- [x] Removed all charts, terminal previews, fake balances/P&L, status strips, and floating drawers from `/`.
- [x] Implemented 7-section clean layout: Nav (`72px`), Hero, Products (3), Features (6), Why THIRUFX (3), FAQ (native `<details>`), Footer.
- [x] Verified contrast ratios in `docs/proof/home/contrast.md` and captured desktop/mobile screenshots in `docs/proof/home/`.

## Phase 3 & 4 — Data Integrity & Hosted Terminal
- [x] Removed hardcoded demo user `"Thirumalai Ganesan"`, `"Pro Elite Trader"`, `"XP 3840"`, `"Level 8"`, `"CLUSDT"`, and `"LIVE MT5"` controls from hosted web terminal.
- [x] Documented third-party market data & backend integrations in `docs/third-party.md`.

## Section 8 — Verification & Build
- [x] Added `npm run verify` (`scripts/verify-all.mjs`) running typechecks, unit/API tests, route-matrix, data audit, contrast check, and secret scan.
- [x] Built static export with `NEXT_PUBLIC_API_BASE_URL=https://thirufx-api.thirufxx.workers.dev`, prepared `deploy_ready/`, and updated `thirufx-static-deploy.zip`.
