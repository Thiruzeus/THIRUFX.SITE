import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";

const root = process.cwd();
const tmpDir = path.join(root, ".tmp-worker-srv");
fs.rmSync(tmpDir, { recursive: true, force: true });
fs.mkdirSync(tmpDir, { recursive: true });

execSync(
  `npx tsc backend-worker/src/index.ts --outDir .tmp-worker-srv --module commonjs --moduleResolution node --target es2022 --skipLibCheck --esModuleInterop`,
  { stdio: "inherit" }
);
fs.writeFileSync(path.join(tmpDir, "package.json"), JSON.stringify({ type: "commonjs" }));

const mod = await import(
  pathToFileURL(path.join(tmpDir, "index.js")).href
);
const worker = mod.default?.fetch ? mod.default : mod.default?.default;
if (!worker?.fetch) {
  throw new Error("Compiled worker export missing fetch()");
}

function createSqliteD1(schemaPath) {
  const db = new DatabaseSync(":memory:");
  db.exec(fs.readFileSync(schemaPath, "utf8"));
  function makeStatement(query, bound = []) {
    return {
      bind(...vals) {
        return makeStatement(query, vals);
      },
      async first(colName) {
        const row = db.prepare(query).get(...bound) || null;
        if (!row) return null;
        return colName ? row[colName] : row;
      },
      async all() {
        return { results: db.prepare(query).all(...bound), success: true };
      },
      async run() {
        const info = db.prepare(query).run(...bound);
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
      for (const s of statements) out.push(await s.run());
      return out;
    },
  };
}

const env = {
  DB: createSqliteD1(path.join(root, "backend-worker/schema.sql")),
  SESSION_SECRET: process.env.SESSION_SECRET || "e2e_worker_session_secret_2026_abcdef",
  ADMIN_BOOTSTRAP_KEY: process.env.ADMIN_BOOTSTRAP_KEY || "e2e_admin_bootstrap_2026",
  ALLOWED_ORIGINS: "*",
};

const requestedPort = Number(process.argv[2] || 0);

const server = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const bodyBuf = Buffer.concat(chunks);
  const url = `http://127.0.0.1:${server.address().port}${req.url || "/"}`;

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
  }

  const webReq = new Request(url, {
    method: req.method,
    headers,
    body: req.method === "GET" || req.method === "HEAD" ? undefined : bodyBuf,
  });

  const webRes = await worker.fetch(webReq, env);
  res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
  const ab = await webRes.arrayBuffer();
  res.end(Buffer.from(ab));
});

server.listen(requestedPort, "127.0.0.1", () => {
  console.log(`WORKER_READY http://127.0.0.1:${server.address().port}`);
});

function shutdown() {
  server.close(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
