#!/usr/bin/env node
// Copy an eval fixture into a fresh workspace and apply its setup.
// Usage: node evals/setup.mjs <fixture> <dest>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [fixture, dest] = process.argv.slice(2);
if (!fixture || !dest) { console.error("Usage: node evals/setup.mjs <fixture> <dest>"); process.exit(2); }
const src = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", fixture);
if (!fs.existsSync(src)) { console.error(`No fixture ${fixture}`); process.exit(2); }
if (fs.existsSync(dest) && fs.readdirSync(dest).length) { console.error(`${dest} is not empty`); process.exit(2); }
fs.mkdirSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true, filter: (p) => !p.includes(`${path.sep}_later`) });

const env = { ...process.env, GIT_AUTHOR_NAME: "Eval", GIT_AUTHOR_EMAIL: "eval@example.com", GIT_COMMITTER_NAME: "Eval", GIT_COMMITTER_EMAIL: "eval@example.com" };
const git = (...a) => execFileSync("git", a, { cwd: dest, env, encoding: "utf8" }).trim();
if (fixture === "empty") { console.log(`Ready: ${dest}`); process.exit(0); }

git("init", "-q", "-b", "main");
git("add", ".");
git("commit", "-q", "-m", "Initial import");

if (fixture === "resume-handover") {
  const head = git("rev-parse", "--short", "HEAD");
  const state = path.join(dest, ".considered", "state.md");
  fs.writeFileSync(state, fs.readFileSync(state, "utf8").replace("SETUP_FILLS_THIS", head));
  git("commit", "-qam", "Record last reviewed commit");
  // A teammate changes the audience outside the workflow, and adds code.
  const product = path.join(dest, "PRODUCT.md");
  fs.writeFileSync(product, fs.readFileSync(product, "utf8").replace(
    /- \[confirmed 2026-11-20\] Charge nurses and staff nurses[^\n]*/,
    "- [confirmed 2026-11-28] Charge nurses on intensive care units (ICU) only for the pilot; ward nurses later.",
  ));
  fs.writeFileSync(path.join(dest, "src", "ventilator.ts"), "export interface VentSettings { mode: string; fio2: number; peep: number }\n");
  git("add", ".");
  git("commit", "-qm", "Narrow pilot to ICU; add ventilator settings type");
}
console.log(`Ready: ${dest}`);
