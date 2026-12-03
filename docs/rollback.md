# Rollback & Recovery Procedures

## Static Frontend (`thirufx.site` / Cloudflare Workers Static Assets `shy-bird-1732`)
1. Keep the previous `thirufx-static-deploy.zip` or git commit (`git log -n 5`) as the known-good artifact.
2. To revert code changes locally:
   ```bash
   git checkout -- src/ next.config.mjs package.json
   ```
3. To rebuild and re-prepare `deploy_ready/` from any commit:
   ```bash
   NEXT_PUBLIC_API_BASE_URL=https://thirufx-api.thirufxx.workers.dev npm run build
   npm run prepare:deploy
   ```

## Backend Worker (`thirufx-api.thirufxx.workers.dev`) & D1 (`thirufx-db`)
- Backend Worker (`backend-worker/src/index.ts`) and D1 schema (`backend-worker/schema.sql`) were not modified in this release.
- If needed, redeploy Worker from `backend-worker/`:
  ```bash
  cd backend-worker
  npx wrangler deploy
  ```
- D1 database ID: `ffe4ddc6-a50b-4906-b694-447c391bfe00`.
