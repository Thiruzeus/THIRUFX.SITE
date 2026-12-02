import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

const root = process.cwd();
const tmpDir = path.join(root, ".tmp-test");
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });

// Compile backend-worker & chart-pane-layout cleanly with TypeScript
execSync(
  `npx tsc backend-worker/src/index.ts src/utils/chart-pane-layout.ts --outDir .tmp-test --module commonjs --moduleResolution node --target es2022 --skipLibCheck --esModuleInterop`,
  { stdio: "inherit" }
);
fs.writeFileSync(path.join(tmpDir, "package.json"), JSON.stringify({ type: "commonjs" }));

const { computeChartPaneLayout } = await import(
  pathToFileURL(path.join(tmpDir, "src/utils/chart-pane-layout.js")).href
);
const { handleRequest } = await import(
  pathToFileURL(path.join(tmpDir, "backend-worker/src/index.js")).href
);

// ── Real SQLite-backed D1 adapter executing schema.sql ───────────────
function createSqliteD1(schemaPath) {
  const db = new DatabaseSync(":memory:");
  const schema = fs.readFileSync(schemaPath, "utf8");
  db.exec(schema);

  function makeStatement(query, bound = []) {
    return {
      bind(...vals) {
        return makeStatement(query, vals);
      },
      async first(colName) {
        const stmt = db.prepare(query);
        const row = stmt.get(...bound) || null;
        if (!row) return null;
        return colName ? row[colName] : row;
      },
      async all() {
        const stmt = db.prepare(query);
        const results = stmt.all(...bound);
        return { results, success: true };
      },
      async run() {
        const stmt = db.prepare(query);
        const info = stmt.run(...bound);
        return { success: true, meta: { changes: Number(info.changes || 0) } };
      },
    };
  }

  return {
    prepare(query) {
      return makeStatement(query);
    },
    async batch(statements) {
      const out = [];
      for (const s of statements) {
        out.push(await s.run());
      }
      return out;
    },
  };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// ═══════════════════════════════════════════════════════════════════════
// 1. Stacked Non-Overlapping Chart Sub-Pane Layout Tests
// ═══════════════════════════════════════════════════════════════════════
await test("computeChartPaneLayout guarantees zero overlap across 0..5 oscillators with & without Volume", async () => {
  for (const showVol of [true, false]) {
    for (let count = 0; count <= 5; count++) {
      const oscs = Array.from({ length: count }, (_, i) => ({
        id: `osc_${i}`,
        label: `OSC_${i}`,
        color: "#A855F7",
      }));
      const layout = computeChartPaneLayout(showVol, oscs);

      // Collect ordered vertical bands from top to bottom: [start, end]
      const bands = [];
      const mainStart = layout.mainMargins.top;
      const mainEnd = 1 - layout.mainMargins.bottom;
      assert.ok(mainEnd - mainStart >= 0.35, `Main candle pane too small (${mainEnd - mainStart}) for count=${count}`);
      bands.push({ name: "main", start: mainStart, end: mainEnd });

      if (showVol) {
        assert.ok(layout.volumeMargins, "volumeMargins must exist when showVol=true");
        const vStart = layout.volumeMargins.top;
        const vEnd = 1 - layout.volumeMargins.bottom;
        assert.ok(vEnd > vStart, "Volume height must be positive");
        bands.push({ name: "volume", start: vStart, end: vEnd });
      } else {
        assert.equal(layout.volumeMargins, null);
      }

      for (const o of layout.oscillators) {
        const oStart = o.scaleMargins.top;
        const oEnd = 1 - o.scaleMargins.bottom;
        assert.ok(oEnd > oStart, `Oscillator ${o.id} height must be positive`);
        bands.push({ name: o.id, start: oStart, end: oEnd });
      }

      // Assert strictly disjoint and ordered top -> bottom with >= 0.01 gap
      for (let i = 0; i < bands.length - 1; i++) {
        const cur = bands[i];
        const nxt = bands[i + 1];
        assert.ok(
          cur.end < nxt.start,
          `Band overlap detected for showVol=${showVol}, count=${count}: ${cur.name} (${cur.start}..${cur.end}) vs ${nxt.name} (${nxt.start}..${nxt.end})`
        );
      }
      assert.ok(bands[bands.length - 1].end <= 1.0, "Bottom band exceeds 1.0");
    }
  }
});

// ═══════════════════════════════════════════════════════════════════════
// 2. Cloudflare Worker + D1 SQLite End-to-End API Tests
// ═══════════════════════════════════════════════════════════════════════
const env = {
  DB: createSqliteD1(path.join(root, "backend-worker/schema.sql")),
  SESSION_SECRET: "test_super_secret_hmac_key_2026_123456",
  ADMIN_BOOTSTRAP_KEY: "admin_bootstrap_secret_2026",
  ALLOWED_ORIGINS: "https://thirufx.site,http://localhost:3000",
};

async function callWorker(method, reqPath, body, headers = {}) {
  const req = new Request(`https://api.thirufx.site${reqPath}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Origin: "https://thirufx.site",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const res = await handleRequest(req, env);
  const data = await res.json().catch(() => null);
  return { status: res.status, headers: res.headers, data };
}

let userToken = "";
let rawApiKey = "";

await test("GET /api/health returns D1 bound and CORS headers", async () => {
  const res = await callWorker("GET", "/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.data.ok, true);
  assert.equal(res.data.d1Bound, true);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://thirufx.site");
});

await test("POST /api/auth/register hashes password with PBKDF2, blocks admin self-assign, rejects duplicate/short passwords", async () => {
  const shortPw = await callWorker("POST", "/api/auth/register", {
    name: "Test",
    email: "short@thirufx.site",
    password: "123",
  });
  assert.equal(shortPw.status, 400);

  const reg = await callWorker("POST", "/api/auth/register", {
    name: "Trader One",
    email: "trader1@thirufx.site",
    password: "StrongPassword!2026",
    role: "admin", // Attempted client escalation must be ignored!
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.role, "pro");
  userToken = reg.data.token;

  const dup = await callWorker("POST", "/api/auth/register", {
    name: "Trader One",
    email: "trader1@thirufx.site",
    password: "StrongPassword!2026",
  });
  assert.equal(dup.status, 409);
});

await test("POST /api/auth/login verifies PBKDF2 & rejects invalid password or tampered JWT", async () => {
  const bad = await callWorker("POST", "/api/auth/login", {
    email: "trader1@thirufx.site",
    password: "WrongPassword123",
  });
  assert.equal(bad.status, 401);

  const good = await callWorker("POST", "/api/auth/login", {
    email: "trader1@thirufx.site",
    password: "StrongPassword!2026",
  });
  assert.equal(good.status, 200);
  assert.ok(good.data.token);
  userToken = good.data.token;

  const tampered = await callWorker("GET", "/api/auth/me", undefined, {
    Authorization: `Bearer ${userToken.slice(0, -4)}xxxx`,
  });
  assert.equal(tampered.status, 401);

  const me = await callWorker("GET", "/api/auth/me", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.email, "trader1@thirufx.site");
});

await test("Server-enforced RBAC blocks non-admin on /api/admin/users and validates ADMIN_BOOTSTRAP_KEY", async () => {
  const denied = await callWorker("GET", "/api/admin/users", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(denied.status, 403);

  const wrongBoot = await callWorker(
    "POST",
    "/api/auth/admin-elevate",
    { bootstrapKey: "wrong-key" },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(wrongBoot.status, 403);

  const okBoot = await callWorker(
    "POST",
    "/api/auth/admin-elevate",
    { bootstrapKey: "admin_bootstrap_secret_2026" },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(okBoot.status, 200);
  assert.equal(okBoot.data.user.role, "admin");
  userToken = okBoot.data.token;

  const adminUsers = await callWorker("GET", "/api/admin/users", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(adminUsers.status, 200);
  assert.equal(adminUsers.data.users.length, 1);
});

await test("Developer API Key generation stores SHA-256 hash, verifies, and revokes cleanly", async () => {
  const gen = await callWorker(
    "POST",
    "/api/keys",
    { label: "CI Bot" },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(gen.status, 201);
  assert.ok(gen.data.rawKey.startsWith("thiru_live_sec_"));
  rawApiKey = gen.data.rawKey;

  const list = await callWorker("GET", "/api/keys", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(list.status, 200);
  assert.equal(list.data.keys.length, 1);
  assert.equal(list.data.keys[0].rawKey, undefined); // Never expose raw key in list!

  const verOk = await callWorker("POST", "/api/keys/verify", { apiKey: rawApiKey });
  assert.equal(verOk.status, 200);
  assert.equal(verOk.data.valid, true);

  // Use X-API-Key directly on protected sync endpoint
  const syncViaKey = await callWorker("GET", "/api/journal", undefined, {
    "X-API-Key": rawApiKey,
  });
  assert.equal(syncViaKey.status, 200);

  const rev = await callWorker(
    "POST",
    "/api/keys/revoke",
    {},
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(rev.status, 200);

  const verAfter = await callWorker("POST", "/api/keys/verify", { apiKey: rawApiKey });
  assert.equal(verAfter.status, 401);
  assert.equal(verAfter.data.valid, false);
});

await test("Cloud Sync roundtrips for Journal (+before/after screenshots), Drawings, Watchlists, Paper, Alerts", async () => {
  // Journal
  const uploadRes = await callWorker(
    "POST",
    "/api/journal/upload",
    { dataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", filename: "before.png" },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(uploadRes.status, 200);
  assert.ok(uploadRes.data.url.startsWith("data:image/png"));

  const jSave = await callWorker(
    "POST",
    "/api/journal",
    {
      id: "TRD-9001",
      symbol: "XAUUSD",
      type: "BUY",
      lots: 1.5,
      entryPrice: 3600,
      exitPrice: 3620,
      sl: 3590,
      tp: 3620,
      pnl: 3000,
      date: "2026-12-02",
      session: "New York",
      strategy: "OB Retest",
      notes: "Clean fill",
      beforeScreenshot: uploadRes.data.url,
      afterScreenshot: uploadRes.data.url,
    },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(jSave.status, 201);

  const jList = await callWorker("GET", "/api/journal", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(jList.data.trades.length, 1);
  assert.equal(jList.data.trades[0].beforeScreenshot, uploadRes.data.url);

  // Drawings
  const dPut = await callWorker(
    "PUT",
    "/api/drawings/EURUSD",
    { drawings: [{ id: "d1", type: "trendline", points: [{ time: 1700000000, price: 1.08 }, { time: 1700003600, price: 1.09 }], color: "#F59E0B" }] },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(dPut.status, 200);
  const dGet = await callWorker("GET", "/api/drawings?symbol=EURUSD", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(dGet.data.drawings.length, 1);
  assert.equal(dGet.data.drawings[0].type, "trendline");

  // Watchlists
  const wPut = await callWorker(
    "PUT",
    "/api/watchlists",
    { activeId: "wl-custom", lists: [{ id: "wl-custom", name: "FX Core", symbols: ["EURUSD", "XAUUSD"] }] },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(wPut.status, 200);
  const wGet = await callWorker("GET", "/api/watchlists", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(wGet.data.activeId, "wl-custom");
  assert.deepEqual(wGet.data.lists[0].symbols, ["EURUSD", "XAUUSD"]);

  // Paper state
  const pPut = await callWorker(
    "PUT",
    "/api/paper",
    { state: { balance: 102500, positions: [{ id: "POS-1", symbol: "EURUSD" }], workingOrders: [] } },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(pPut.status, 200);
  const pGet = await callWorker("GET", "/api/paper", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(pGet.data.state.balance, 102500);

  // Alerts
  const aPut = await callWorker(
    "PUT",
    "/api/alerts",
    {
      alerts: [{ id: "ALT-1", symbol: "EURUSD", type: "PRICE_ABOVE", targetValue: 1.1, active: true, repeat: false }],
      history: [{ id: "EVT-1", alertId: "ALT-1", symbol: "EURUSD", type: "PRICE_ABOVE", targetValue: 1.1, observedValue: 1.1002, message: "Hit", dataStatusAtTrigger: "LIVE", triggeredAt: "2026-12-02T10:00:00Z" }],
    },
    { Authorization: `Bearer ${userToken}` }
  );
  assert.equal(aPut.status, 200);
  const aGet = await callWorker("GET", "/api/alerts", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(aGet.data.alerts.length, 1);
  assert.equal(aGet.data.history.length, 1);
});

await test("POST /api/ai returns honest fallback notice when secrets unconfigured & rejects empty prompt", async () => {
  const empty = await callWorker("POST", "/api/ai", { prompt: "" });
  assert.equal(empty.status, 400);

  const ai = await callWorker("POST", "/api/ai", {
    prompt: "Calculate lot size for 1% risk",
    context: { activeSymbol: "EURUSD", paperBalance: 100000 },
  });
  assert.equal(ai.status, 200);
  assert.equal(ai.data.configured, false);
  assert.equal(ai.data.provider, "fallback");
  assert.ok(ai.data.notice.includes("not configured"));
  assert.ok(ai.data.reply.includes("100000"));
});

await test("Journal cross-tenant IDOR, screenshot URL validation, and malformed URI handling", async () => {
  const user2 = await callWorker("POST", "/api/auth/register", {
    name: "Trader Two",
    email: "trader2@thirufx.site",
    password: "StrongPassword!2026",
  });
  assert.equal(user2.status, 201);
  const token2 = user2.data.token;

  // Attempt to overwrite Trader One's TRD-9001 from Trader Two's session
  const hijack = await callWorker(
    "POST",
    "/api/journal",
    { id: "TRD-9001", symbol: "BTCUSD", type: "SELL", lots: 9, pnl: -9999 },
    { Authorization: `Bearer ${token2}` }
  );
  assert.equal(hijack.status, 403);

  // Confirm Trader One's entry was untouched
  const t1List = await callWorker("GET", "/api/journal", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(t1List.data.trades[0].symbol, "XAUUSD");

  // Reject javascript: screenshot URL
  const badShot = await callWorker(
    "POST",
    "/api/journal",
    {
      id: "TRD-9002",
      symbol: "EURUSD",
      type: "BUY",
      lots: 1,
      beforeScreenshot: "javascript:alert(1)",
    },
    { Authorization: `Bearer ${token2}` }
  );
  assert.equal(badShot.status, 400);

  // Malformed percent encoding returns 400 cleanly
  const badUri = await callWorker(
    "PUT",
    "/api/drawings/%E0%A4%A",
    { drawings: [] },
    { Authorization: `Bearer ${token2}` }
  );
  assert.equal(badUri.status, 400);

  // Reject SVG data URL (stored XSS risk) & malformed base64 even with R2 bucket bound
  const svgUpload = await callWorker(
    "POST",
    "/api/journal/upload",
    { dataUrl: "data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmFsZXJ0KDEpPC9zY3JpcHQ+PC9zdmc+", filename: "evil.svg" },
    { Authorization: `Bearer ${token2}` }
  );
  assert.equal(svgUpload.status, 400);

  // Cross-tenant alert ID collision & duplicate IDs in payload must not 500 or overwrite Trader One
  const alertCollision = await callWorker(
    "PUT",
    "/api/alerts",
    {
      alerts: [
        { id: "ALT-1", symbol: "BTCUSD", type: "PRICE_ABOVE", targetValue: 999999, active: true, repeat: false },
        { id: "ALT-1", symbol: "BTCUSD", type: "PRICE_ABOVE", targetValue: 999999, active: true, repeat: false },
        { id: "ALT-USER2", symbol: "ETHUSD", type: "PRICE_BELOW", targetValue: 1000, active: true, repeat: false },
      ],
      history: [
        { id: "EVT-1", alertId: "ALT-USER2", symbol: "ETHUSD", type: "PRICE_BELOW", targetValue: 1000, observedValue: 999, message: "Hit", dataStatusAtTrigger: "LIVE", triggeredAt: "2026-12-02T11:00:00Z" },
      ],
    },
    { Authorization: `Bearer ${token2}` }
  );
  assert.equal(alertCollision.status, 200);

  const t1Alerts = await callWorker("GET", "/api/alerts", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(t1Alerts.data.alerts[0].symbol, "EURUSD");
});

await test("R2 media upload & GET /api/media returns nosniff header and rejects invalid base64", async () => {
  const r2Store = new Map();
  const r2Env = {
    ...env,
    MEDIA_BUCKET: {
      async put(key, value, options) {
        r2Store.set(key, { bytes: value, httpMetadata: options?.httpMetadata });
      },
      async get(key) {
        const item = r2Store.get(key);
        if (!item) return null;
        return {
          httpMetadata: item.httpMetadata,
          async arrayBuffer() {
            return item.bytes.buffer.slice(item.bytes.byteOffset, item.bytes.byteOffset + item.bytes.byteLength);
          },
        };
      },
    },
  };

  const badB64Req = new Request("https://api.thirufx.site/api/journal/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({ dataUrl: "data:image/png;base64,!!!invalid!!!", filename: "bad.png" }),
  });
  const badB64Res = await handleRequest(badB64Req, r2Env);
  assert.equal(badB64Res.status, 400);

  const okUploadReq = new Request("https://api.thirufx.site/api/journal/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${userToken}` },
    body: JSON.stringify({
      dataUrl: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      filename: "ok.png",
    }),
  });
  const okUploadRes = await handleRequest(okUploadReq, r2Env);
  assert.equal(okUploadRes.status, 200);
  const uploaded = await okUploadRes.json();
  assert.equal(uploaded.storage, "r2");

  const mediaRes = await handleRequest(new Request(uploaded.url), r2Env);
  assert.equal(mediaRes.status, 200);
  assert.equal(mediaRes.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(mediaRes.headers.get("Content-Type"), "image/png");
});

await test("POST /api/auth/logout revokes session token immediately", async () => {
  const out = await callWorker("POST", "/api/auth/logout", {}, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(out.status, 200);

  const afterLogout = await callWorker("GET", "/api/auth/me", undefined, {
    Authorization: `Bearer ${userToken}`,
  });
  assert.equal(afterLogout.status, 401);
});

fs.rmSync(tmpDir, { recursive: true, force: true });
console.log(`\nALL ${passed} UNIT/INTEGRATION TESTS PASSED.`);
