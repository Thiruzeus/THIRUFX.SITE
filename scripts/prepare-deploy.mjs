import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "out");
const deployDir = path.join(rootDir, "deploy_ready");

if (!fs.existsSync(outDir)) {
  console.error("ERROR: out/ directory does not exist. Run `npm run build` first.");
  process.exit(1);
}

// 1. Recreate deploy_ready/ from out/
fs.rmSync(deployDir, { recursive: true, force: true });
fs.cpSync(outDir, deployDir, { recursive: true });

// 2. Rename _next -> next_assets
const oldNextDir = path.join(deployDir, "_next");
const newNextDir = path.join(deployDir, "next_assets");
if (fs.existsSync(oldNextDir)) {
  fs.renameSync(oldNextDir, newNextDir);
}

// 3. Rewrite all _next references in text assets
const TEXT_EXTS = new Set([".html", ".js", ".css", ".txt", ".json", ".svg", ".xml", ".webmanifest"]);
let rewrittenFiles = 0;

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!TEXT_EXTS.has(ext)) continue;
      const content = fs.readFileSync(full, "utf8");
      if (content.includes("_next/")) {
        const updated = content
          .replaceAll("/_next/", "/next_assets/")
          .replaceAll("_next/", "next_assets/");
        fs.writeFileSync(full, updated, "utf8");
        rewrittenFiles += 1;
      }
    }
  }
}

walk(deployDir);

// 4. Verify zero leftover /_next/ or _next/static references
const leftovers = [];
function verify(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next") {
        leftovers.push(full);
      } else {
        verify(full);
      }
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!TEXT_EXTS.has(ext)) continue;
      const content = fs.readFileSync(full, "utf8");
      if (content.includes("/_next/") || content.includes("_next/static")) {
        leftovers.push(full);
      }
    }
  }
}

verify(deployDir);

if (leftovers.length > 0) {
  console.error("ERROR: Leftover _next references found in:", leftovers);
  process.exit(1);
}

console.log(
  `Prepared deploy_ready/ successfully (rewrote ${rewrittenFiles} files, 0 leftover /_next/ references).`
);
