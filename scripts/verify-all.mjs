import { execSync } from "node:child_process";

const steps = [
  ["TypeScript (Frontend)", "npx tsc --noEmit"],
  ["TypeScript (Backend Worker)", "npx tsc -p backend-worker/tsconfig.json --noEmit"],
  ["Unit & Worker API Tests", "npm test"],
  ["Data Integrity Audit", "node scripts/audit-data.mjs"],
  ["Live Worker, Contrast, Secret & SEO Audit", "node scripts/audit-live.mjs"],
  ["Playwright Route Matrix & Homepage Proof", "node scripts/route-matrix.mjs"],
];

for (const [label, cmd] of steps) {
  console.log(`\n=== ${label} ===`);
  execSync(cmd, { stdio: "inherit" });
}

console.log("\nALL VERIFICATION CHECKS PASSED.");
