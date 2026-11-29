// Startet Apps-Script-Mock und `wrangler pages dev` parallel; Strg+C beendet beide.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync(".dev.vars")) {
  console.warn("Hinweis: .dev.vars fehlt – kopiere .dev.vars.example nach .dev.vars.");
}

const wrangler = process.platform === "win32" ? "node_modules\\.bin\\wrangler.cmd" : "node_modules/.bin/wrangler";
const kinder = [
  spawn(process.execPath, ["dev/mock-apps-script.mjs"], { stdio: "inherit" }),
  spawn(wrangler, ["pages", "dev", "public", "--port", "8788"], { stdio: "inherit", shell: process.platform === "win32" }),
];

let beendet = false;
function beenden(code = 0) {
  if (beendet) return;
  beendet = true;
  for (const k of kinder) if (k.exitCode === null) k.kill("SIGTERM");
  setTimeout(() => process.exit(code), 500).unref();
}

for (const k of kinder) k.on("exit", (code) => beenden(code ?? 0));
process.on("SIGINT", () => beenden(0));
process.on("SIGTERM", () => beenden(0));
