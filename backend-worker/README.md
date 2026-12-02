# THIRUFX Backend Worker (Cloudflare Workers + D1)

Production serverless API for authentication (PBKDF2-SHA256 + HMAC-SHA256 session tokens), RBAC enforcement, hashed Developer API Keys, cloud sync (Journal + Screenshots, Chart Drawings, Watchlists, Paper Positions/Orders, Price Alerts), and server-side AI proxy.

## 1. Create D1 Database & Apply Schema

```bash
cd backend-worker
npx wrangler d1 create thirufx-db
# Copy the returned database_id into backend-worker/wrangler.toml

npx wrangler d1 execute thirufx-db --remote --file=./schema.sql
```

## 2. Configure Secrets

```bash
# Required for HMAC-SHA256 session tokens (use >= 32 random bytes)
npx wrangler secret put SESSION_SECRET

# Required for server-side admin verification (/api/auth/admin-elevate)
npx wrangler secret put ADMIN_BOOTSTRAP_KEY

# Optional: enable live LLM responses via /api/ai
npx wrangler secret put OPENAI_API_KEY
# OR
npx wrangler secret put GEMINI_API_KEY
```

## 3. Deploy Worker & Connect Frontend

```bash
npx wrangler deploy
```

Set the deployed Worker URL in your frontend build environment or GitHub Repository Variable:
- `NEXT_PUBLIC_API_BASE_URL=https://thirufx-api.<your-subdomain>.workers.dev`

When `NEXT_PUBLIC_API_BASE_URL` is not configured, the static frontend automatically runs in clean offline/local fallback mode using `localStorage` and browser WebCrypto.

## 4. GitHub Actions CI/CD Secrets

Configure these secrets in your GitHub repository (`Settings -> Secrets and variables -> Actions`):
- `CLOUDFLARE_API_TOKEN` — Cloudflare API token with `Cloudflare Pages: Edit` (and `Workers Scripts: Edit` if deploying Worker from CI)
- `CLOUDFLARE_ACCOUNT_ID` — Your Cloudflare Account ID
- Optional Variable: `NEXT_PUBLIC_API_BASE_URL` — Worker URL baked into the static export
- Optional Variable: `CLOUDFLARE_PAGES_PROJECT` — Defaults to `thirufx-site`
- Optional Variable: `DEPLOY_BACKEND_WORKER` — Set to `'true'` to also deploy `backend-worker/` on push to `main`
