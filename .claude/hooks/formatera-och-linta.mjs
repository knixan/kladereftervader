// PostToolUse(Edit|Write): formaterar filen som just ändrades med Prettier och
// kör sedan ESLint med repots eslint.config.mjs. Lintfel skickas tillbaka till
// agenten (exit 2 + stderr) medan ändringen fortfarande är färsk.
//
// Prettier och ESLint körs bara om de går att hitta och starta. I dag finns
// ingen Prettier i repot, och ESLint kraschar (se AGENTS.md § Kommandon) –
// då släpps allt igenom. När verktygen lagas börjar hooken fungera av sig själv.
// Bara lintfel rapporteras, inte varningar.
// Fail-open: allt vi inte kan hantera säkert släpps igenom med exit 0.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const repo = process.env.CLAUDE_PROJECT_DIR;
if (!repo) process.exit(0);

let fil = "";
try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  fil = String(input?.tool_input?.file_path ?? "");
} catch {
  process.exit(0);
}
if (!fil || !existsSync(fil)) process.exit(0);

const abs = path.resolve(fil);
const rel = path.relative(repo, abs);
if (rel.startsWith("..") || path.isAbsolute(rel)) process.exit(0);
if (/(^|[\\/])(node_modules|\.next|\.claude)[\\/]/.test(rel)) process.exit(0);
// Genererat av Serwist vid build.
if (/^public[\\/](sw|workbox-)/.test(rel)) process.exit(0);

/** Sökväg till ett pakets CLI, löst från en viss mapps package.json. */
function bin(fran, paket, ...delar) {
  try {
    const req = createRequire(path.join(fran, "package.json"));
    return path.join(
      path.dirname(req.resolve(`${paket}/package.json`)),
      ...delar,
    );
  } catch {
    return null;
  }
}

// 1. Prettier – om det är installerat. --ignore-unknown hoppar över filtyper
//    Prettier inte kan.
const prettier = bin(repo, "prettier", "bin", "prettier.cjs");
if (prettier && existsSync(prettier)) {
  try {
    execFileSync(
      process.execPath,
      [prettier, "--write", "--ignore-unknown", "--log-level", "warn", rel],
      { cwd: repo, stdio: "ignore" },
    );
  } catch {
    // Syntaxfel o.d. – ESLint nedan (eller typkontrollen) säger mer.
  }
}

// 2. ESLint – bara för kod.
if (!/\.(ts|tsx|mts|mjs)$/.test(abs)) process.exit(0);
if (!existsSync(path.join(repo, "eslint.config.mjs"))) process.exit(0);

const eslint = bin(repo, "eslint", "bin", "eslint.js");
if (!eslint || !existsSync(eslint)) process.exit(0);

try {
  execFileSync(process.execPath, [eslint, rel, "--quiet", "--no-warn-ignored"], {
    cwd: repo,
    stdio: ["ignore", "pipe", "pipe"],
    encoding: "utf8",
  });
  process.exit(0);
} catch (err) {
  // Exit 1 = lintfel. Annat (krasch, saknad config) släpps igenom.
  if (err?.status !== 1) process.exit(0);
  const ut = `${err.stdout ?? ""}${err.stderr ?? ""}`.trim();
  if (!ut) process.exit(0);
  console.error(`ESLint hittade fel i ${rel}:\n\n${ut}`);
  process.exit(2);
}
