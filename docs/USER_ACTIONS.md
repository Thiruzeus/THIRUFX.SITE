# Pending User / Deployment Actions

1. **Deploy Updated Static Assets to `https://thirufx.site` (Cloudflare Workers Static Assets `shy-bird-1732`):**
   - Upload the newly built `deploy_ready/` directory (or `thirufx-static-deploy.zip`) to Cloudflare Workers Static Assets (`shy-bird-1732`).
   - Example using Wrangler (if configured):
     ```bash
     npx wrangler deploy --assets=deploy_ready
     ```
2. **Optional Backend Secrets (on `thirufx-api.thirufxx.workers.dev`):**
   - `aiConfigured` is currently `false` on `/api/health`. If you want live AI responses instead of the deterministic fallback notice, set your AI provider secret on the Worker.
   - `r2Bound` is currently `false` on `/api/health`. Journal screenshots fall back to base64 data URLs in D1 unless an R2 bucket is bound.
3. **Legal Review:**
   - Review the draft legal pages (`/privacy`, `/terms`, `/risk-disclaimer`, `/cookies`) with legal counsel before commercial launch.
