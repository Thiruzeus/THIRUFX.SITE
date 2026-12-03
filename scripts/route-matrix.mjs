import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function loadPlaywright() {
  try {
    return require("playwright");
  } catch {
    const npxDir = path.join(process.env.LOCALAPPDATA || "", "npm-cache", "_npx");
    if (fs.existsSync(npxDir)) {
      for (const d of fs.readdirSync(npxDir)) {
        const pw = path.join(npxDir, d, "node_modules", "playwright");
        if (fs.existsSync(pw)) return require(pw);
      }
    }
    throw new Error("Playwright not found locally or in npx cache.");
  }
}

const { chromium } = loadPlaywright();
const rootDir = process.cwd();
const deployDir = path.join(rootDir, "deploy_ready");

if (!fs.existsSync(deployDir)) {
  console.error("ERROR: deploy_ready/ does not exist. Run `npm run build && npm run prepare:deploy` first.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let filePath = path.join(deployDir, urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath) && fs.existsSync(filePath + ".html")) {
    filePath += ".html";
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    fs.createReadStream(path.join(deployDir, "404.html")).pipe(res);
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

const ROUTES = [
  "/",
  "/products/",
  "/features/",
  "/terminal/",
  "/tools/",
  "/journal/",
  "/indicators/",
  "/pricing/",
  "/about/",
  "/contact/",
  "/faq/",
  "/docs/",
  "/privacy/",
  "/terms/",
  "/risk-disclaimer/",
  "/cookies/",
  "/login/",
  "/register/",
  "/dashboard/",
  "/dashboard/terminal/",
  "/dashboard/notifications/",
  "/admin/",
];

(async () => {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium
    .launch({ headless: true, channel: "chrome" })
    .catch(() => chromium.launch({ headless: true, channel: "msedge" }));

  const results = [];
  const errors = [];

  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 844 } });
    const page = await context.newPage();
    let expecting404 = false;
    page.on("pageerror", (e) => errors.push(`[${width}] PAGEERROR: ${e.message}`));
    page.on("console", (m) => {
      if (m.type() === "error" && !expecting404) errors.push(`[${width}] CONSOLE_ERR: ${m.text()}`);
    });
    page.on("response", (r) => {
      if (r.url().startsWith(base) && r.status() >= 400 && !r.url().includes("/non-existent-route")) {
        errors.push(`[${width}] HTTP_${r.status()}: ${r.url()}`);
      }
    });

    for (const route of ROUTES) {
      await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(300);
      const directLen = (await page.locator("body").textContent()).trim().length;
      await page.reload({ waitUntil: "domcontentloaded", timeout: 30000 });
      await page.waitForTimeout(300);
      const refreshLen = (await page.locator("body").textContent()).trim().length;
      const overflowX = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1
      );
      results.push({ width, route, directLen, refreshLen, overflowX, ok: directLen > 80 && refreshLen > 80 });
    }

    if (width === 1440) {
      // Click navigation from / to every header link
      for (const href of ["/products/", "/features/", "/about/", "/login/", "/register/"]) {
        await page.goto(base + "/", { waitUntil: "networkidle" });
        await page.locator(`header a[href="${href}"]`).first().click();
        await page.waitForTimeout(800);
        if (!page.url().includes(href.replace(/\/$/, ""))) {
          errors.push(`Click from / to ${href} failed (at ${page.url()})`);
        }
      }

      // Back / forward test
      await page.goto(base + "/products/", { waitUntil: "networkidle" });
      await page.locator('a[href="/terminal/"]').first().click();
      await page.waitForTimeout(1000);
      if (!page.url().includes("/terminal")) errors.push("Click /products/ -> /terminal/ failed");
      await page.goBack({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      if (!page.url().includes("/products")) errors.push("goBack to /products/ failed");
      await page.goForward({ waitUntil: "domcontentloaded" });
      await page.waitForTimeout(400);
      if (!page.url().includes("/terminal")) errors.push("goForward to /terminal/ failed");

      // Click FROM /terminal/ -> /features/
      await page.goto(base + "/terminal/", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1800);
      await page.locator('header a[href="/features/"]').first().click();
      await page.waitForTimeout(1000);
      if (!page.url().includes("/features")) {
        errors.push(`Click from /terminal/ to /features/ failed (at ${page.url()})`);
      }

      // 404 test
      expecting404 = true;
      const r404 = await page.goto(base + "/non-existent-route/", { waitUntil: "domcontentloaded" });
      expecting404 = false;
      if (r404.status() !== 404) errors.push(`Expected 404 for unknown route, got ${r404.status()}`);

      // Unauthenticated /admin/ RBAC restriction check
      await page.goto(base + "/admin/", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);
      const adminText = await page.locator("body").textContent();
      if (!adminText || !adminText.includes("Admin Console Restricted")) {
        errors.push("Expected /admin/ to enforce Admin Console Restricted gate when unauthenticated");
      }

      // Login returnTo check
      await page.goto(base + "/login/?returnTo=/dashboard/terminal/", { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(300);
      const loginText = await page.locator("body").textContent();
      if (!loginText || !loginText.includes("Sign In")) {
        errors.push("Expected /login/?returnTo=... to render Sign In form");
      }
    }

    await context.close();
  }

  // Homepage screenshots across 1920, 1440, 1024, 768, 390
  const proofHomeDir = path.join(rootDir, "docs", "proof", "home");
  fs.mkdirSync(proofHomeDir, { recursive: true });
  for (const w of [1920, 1440, 1024, 768, 390]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(base + "/", { waitUntil: "networkidle" });
    const canvasCount = await p.locator("canvas").count();
    if (canvasCount > 0) errors.push(`Homepage at ${w}px has ${canvasCount} canvas elements`);
    await p.screenshot({ path: path.join(proofHomeDir, `home-${w}.png`), fullPage: true });
    await ctx.close();
  }

  // JS-disabled readability check on /
  const noJsCtx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
  const noJsPage = await noJsCtx.newPage();
  await noJsPage.goto(base + "/", { waitUntil: "domcontentloaded" });
  const noJsH1 = await noJsPage.locator("h1").first().textContent();
  if (!noJsH1 || !noJsH1.includes("Trade Smarter")) {
    errors.push("Homepage H1 missing with JS disabled");
  }
  await noJsCtx.close();

  const proofRoutesDir = path.join(rootDir, "docs", "proof", "routes");
  fs.mkdirSync(proofRoutesDir, { recursive: true });
  fs.writeFileSync(
    path.join(proofRoutesDir, "route-matrix.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), results, errors }, null, 2)
  );
  const mdLines = [
    "# Route Matrix Verification Report",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Total checks: ${results.length} | Errors: ${errors.length}`,
    "",
    "| Width | Route | Direct Len | Refresh Len | Overflow X | Status |",
    "| --- | --- | --- | --- | --- | --- |",
    ...results.map(
      (r) => `| ${r.width} | ${r.route} | ${r.directLen} | ${r.refreshLen} | ${r.overflowX} | ${r.ok ? "PASS" : "FAIL"} |`
    ),
  ];
  fs.writeFileSync(path.join(proofRoutesDir, "route-matrix.md"), mdLines.join("\n"));

  await browser.close();
  server.close();

  console.log(`Route matrix completed: ${results.length} route/viewport checks, ${errors.length} errors.`);
  if (errors.length > 0) {
    console.error("ERRORS:", errors);
    process.exit(1);
  }
})();
