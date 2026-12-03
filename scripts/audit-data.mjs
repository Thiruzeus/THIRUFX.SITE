import fs from "node:fs";
import path from "node:path";

const FORBIDDEN = [
  /LIVE MT5/i,
  /Thirumalai/i,
  /99\.98%/,
  /CLUSDT/,
  /Institutional CME Group/i,
  /Pro Elite/i,
  /XP 3840/i,
  /Level 8/i,
  /zero-latency/i,
  /order book depth/i,
  /TradingView/i,
];

const IGNORE_FILES = new Set(["mt5-bridge-adapter.ts", "types.ts", "ohlc-aggregator.ts", "drawings.ts"]);

function scanDir(dir, hits = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full, hits);
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name) && !IGNORE_FILES.has(entry.name)) {
      const text = fs.readFileSync(full, "utf8");
      for (const re of FORBIDDEN) {
        if (re.test(text)) {
          hits.push(`${full}: matched ${re}`);
        }
      }
    }
  }
  return hits;
}

const hits = scanDir(path.join(process.cwd(), "src"));
if (hits.length > 0) {
  console.error("Data integrity audit failed:", hits);
  process.exit(1);
}
console.log("PASS: Data integrity audit (0 forbidden fake/MT5/branding strings in src/).");
