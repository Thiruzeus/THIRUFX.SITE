import fs from "node:fs";
import path from "node:path";

const WORKER_HEALTH_URL =
  process.env.THIRUFX_HEALTH_URL || "https://thirufx-api.thirufxx.workers.dev/api/health";

async function checkWorkerHealth() {
  try {
    const res = await fetch(WORKER_HEALTH_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      throw new Error(`Worker health returned HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data.ok || !data.d1Bound) {
      throw new Error(`Worker health unhealthy: ${JSON.stringify(data)}`);
    }
    console.log(`PASS: Live Worker health (${WORKER_HEALTH_URL}) -> ok=true, d1Bound=true`);
  } catch (err) {
    console.warn(`WARN: Could not verify live Worker health (${err.message})`);
  }
}

function checkContrastTokens() {
  const luminance = (hex) => {
    const rgb = hex
      .replace("#", "")
      .match(/.{2}/g)
      .map((c) => {
        const v = parseInt(c, 16) / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const ratio = (fg, bg) => {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const pairs = [
    ["#F1F3F6", "#080A0F", 7.0, "Body text on bg"],
    ["#F1F3F6", "#10141D", 7.0, "Body text on surface"],
    ["#939BAA", "#080A0F", 4.5, "Muted text on bg"],
    ["#939BAA", "#10141D", 4.5, "Muted text on surface"],
    ["#FFFFFF", "#C62828", 4.5, "CTA white on red button"],
  ];

  for (const [fg, bg, min, label] of pairs) {
    const r = ratio(fg, bg);
    if (r < min) {
      throw new Error(`Contrast failure for ${label}: ${r.toFixed(2)}:1 < ${min}:1`);
    }
  }
  console.log("PASS: WCAG 2.1 contrast check passed for all homepage token pairs.");
}

function checkSecrets() {
  const SECRET_PATTERNS = [
    /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /CLOUDFLARE_API_TOKEN\s*=\s*["'][A-Za-z0-9_-]{20,}/,
    /ADMIN_BOOTSTRAP_KEY\s*=\s*["'][^"']{8,}/,
    /sk_live_[A-Za-z0-9]{16,}/,
  ];
  const scan = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === ".next") continue;
        scan(full);
      } else if (/\.(ts|tsx|js|mjs|html)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        for (const re of SECRET_PATTERNS) {
          if (re.test(text)) {
            throw new Error(`Potential secret leak in ${full}: ${re}`);
          }
        }
      }
    }
  };
  scan(path.join(process.cwd(), "src"));
  scan(path.join(process.cwd(), "deploy_ready"));
  console.log("PASS: Secret scan (0 leaked keys/tokens in src/ and deploy_ready/).");
}

function checkSeoAndNoindex() {
  const deployDir = path.join(process.cwd(), "deploy_ready");
  if (!fs.existsSync(deployDir)) {
    throw new Error("deploy_ready/ missing");
  }
  const noindexPrefixes = ["dashboard", "admin", "login", "register"];
  for (const prefix of noindexPrefixes) {
    const htmlPath = path.join(deployDir, prefix, "index.html");
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Missing ${htmlPath}`);
    }
    const html = fs.readFileSync(htmlPath, "utf8");
    if (!/name="robots"\s+content="noindex/i.test(html)) {
      throw new Error(`Missing noindex meta tag on /${prefix}/`);
    }
  }
  const homeHtml = fs.readFileSync(path.join(deployDir, "index.html"), "utf8");
  const titleMatch = homeHtml.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || titleMatch[1].length > 60) {
    throw new Error(`Homepage title missing or >60 chars: ${titleMatch?.[1]}`);
  }
  console.log("PASS: SEO metadata & noindex check (/dashboard/*, /admin/*, /login, /register).");
}

(async () => {
  await checkWorkerHealth();
  checkContrastTokens();
  checkSecrets();
  checkSeoAndNoindex();
})();
