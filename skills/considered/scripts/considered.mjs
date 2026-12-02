#!/usr/bin/env node
// Considered helper. Zero dependencies; Node.js 18+.
// Run from the project root: node <skill>/scripts/considered.mjs <command> [options]

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REGISTRY_DIR = path.join(SKILL_DIR, "registry");
const RESOURCES_DIR = path.join(REGISTRY_DIR, "resources");

export const STAGES = [
  "discover", "problem", "requirements", "architecture", "design-research",
  "design-system", "build", "verify", "position", "launch",
];
export const PROFILES = ["spike", "prototype", "product", "critical"];
export const STATUSES = ["todo", "active", "done", "skipped", "n/a", "revisit"];
export const LABELS = ["confirmed", "assumption", "recommended", "open", "superseded"];
const KINDS = ["skill", "skill-collection", "design-platform", "library", "tool"];
const INVOKES = ["model", "user", "n/a"];
const STATE_BUDGET = 150;
const DOC_BUDGET = 300;

const HELP = `Usage: node considered.mjs <command> [options]

Commands
  scan [--json]                    Stack, context files, installed skills, state summary
  list [--stage S] [--kind K] [--installed]
                                   Registry rows (with project-local cards)
  show <id> [--install]            One card; --install adds the collection's install routes and detection data
  drift                            Commits and files changed since the state file's last_commit
  check-state                      Lint .considered/state.md and the main docs
  check                            Validate the registry, SKILL.md and INDEX.md (for contributors)
  index                            Regenerate registry/INDEX.md

Options
  --dir <path>                     Project root (default: current directory)
`;

// ---------- small helpers ----------

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) { args[key] = next; i++; }
      else args[key] = true;
    } else args._.push(a);
  }
  return args;
}

function exists(p) { try { fs.accessSync(p); return true; } catch { return false; } }
function isDir(p) { try { return fs.statSync(p).isDirectory(); } catch { return false; } }
function read(p) { try { return fs.readFileSync(p, "utf8"); } catch { return null; } }
function readJson(p) { const t = read(p); if (t === null) return null; try { return JSON.parse(t); } catch { return undefined; } }

function git(dir, args) {
  try {
    return execFileSync("git", args, { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch { return null; }
}

export function parseFrontmatter(text) {
  if (!text || !text.startsWith("---")) return { data: {}, body: text || "" };
  const end = text.indexOf("\n---", 3);
  if (end === -1) return { data: {}, body: text };
  const data = {};
  let lastKey = null;
  for (const line of text.slice(3, end).split("\n")) {
    if (!line.trim()) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (m) {
      lastKey = m[1];
      let v = m[2].trim();
      if (/^["'].*["']$/.test(v)) v = v.slice(1, -1);
      data[lastKey] = v === "|" || v === ">" ? "" : v;
    } else if (lastKey && /^\s+/.test(line) && data[lastKey] !== undefined && typeof data[lastKey] === "string") {
      // continuation of a block scalar or nested map: keep text for length checks
      data[lastKey] = (data[lastKey] + " " + line.trim()).trim();
    }
  }
  return { data, body: text.slice(end + 4) };
}

function walkJson(dir, base = dir, out = []) {
  if (!isDir(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkJson(p, base, out);
    else if (e.name.endsWith(".json")) out.push({ file: p, rel: path.relative(base, p).split(path.sep).join("/") });
  }
  return out;
}

// ---------- registry ----------

export function loadRegistry(projectDir, resourcesDir = RESOURCES_DIR) {
  const cards = new Map();
  const problems = [];
  const sources = [[resourcesDir, false]];
  if (projectDir) sources.push([path.join(projectDir, ".considered", "resources"), true]);
  for (const [dir, local] of sources) {
    for (const { file, rel } of walkJson(dir)) {
      const card = readJson(file);
      if (!card) { problems.push(`${local ? "local " : ""}${rel}: not valid JSON`); continue; }
      card._file = file;
      card._rel = rel;
      card._local = local;
      cards.set(card.id, card);
    }
  }
  return { cards, problems };
}

export function validateCard(card, cards) {
  const errs = [];
  const where = card._rel || card.id;
  const expectId = card._rel ? card._rel.replace(/\.json$/, "") : card.id;
  if (!card.id) errs.push(`${where}: missing id`);
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)?$/.test(card.id)) errs.push(`${where}: id "${card.id}" is not kebab-case`);
  else if (card.id !== expectId) errs.push(`${where}: id "${card.id}" does not match its path "${expectId}"`);
  if (!KINDS.includes(card.kind)) errs.push(`${where}: kind must be one of ${KINDS.join(", ")}`);
  if (!card.summary || typeof card.summary !== "string") errs.push(`${where}: missing summary`);
  else if (card.summary.length > 300) errs.push(`${where}: summary over 300 characters`);
  if (!Array.isArray(card.stages) || card.stages.length === 0) errs.push(`${where}: stages must be a non-empty array`);
  else for (const s of card.stages) if (!STAGES.includes(s)) errs.push(`${where}: unknown stage "${s}"`);
  if (!Array.isArray(card.use_when) || card.use_when.length === 0) errs.push(`${where}: use_when must be a non-empty array`);
  if (card.invoke !== undefined && !INVOKES.includes(card.invoke)) errs.push(`${where}: invoke must be one of ${INVOKES.join(", ")}`);
  if (card.kind === "skill" && !card.invoke) errs.push(`${where}: skills must say whether the model or the user invokes them`);

  const isMember = Boolean(card.collection);
  if (isMember) {
    const parent = cards.get(card.collection);
    if (!parent) errs.push(`${where}: collection "${card.collection}" not found`);
    else if (!Array.isArray(parent.members) || !parent.members.includes(card.id)) errs.push(`${where}: not listed in ${card.collection}.members`);
    if (!card.id.startsWith(card.collection + "/")) errs.push(`${where}: member id must start with "${card.collection}/"`);
  } else {
    const s = card.source;
    if (!s || typeof s !== "object") errs.push(`${where}: missing source`);
    else {
      if (!s.url || !/^https:\/\//.test(s.url)) errs.push(`${where}: source.url must be an https URL`);
      if (!s.license) errs.push(`${where}: source.license is required`);
      if (!s.verified || !/^\d{4}-\d{2}-\d{2}$/.test(s.verified)) errs.push(`${where}: source.verified must be a YYYY-MM-DD date`);
      if (s.repo && !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s.repo)) errs.push(`${where}: source.repo must be owner/name`);
    }
    if ((card.kind === "skill" || card.kind === "skill-collection") && !card.install) errs.push(`${where}: skills need install routes`);
  }
  if (card.install) {
    for (const [k, v] of Object.entries(card.install)) {
      if (k === "notes") continue;
      if (!["claude-code", "codex", "other"].includes(k)) errs.push(`${where}: unknown install route "${k}"`);
      else if (!v || !Array.isArray(v.commands) || v.commands.length === 0) errs.push(`${where}: install.${k}.commands must be a non-empty array`);
    }
  }
  if (card.kind === "skill-collection") {
    if (!Array.isArray(card.members) || card.members.length === 0) errs.push(`${where}: collections need members`);
    else for (const id of card.members) if (!cards.has(id)) errs.push(`${where}: member "${id}" has no card`);
  }
  for (const alt of card.alternatives || []) if (!cards.has(alt)) errs.push(`${where}: alternative "${alt}" has no card`);
  for (const req of card.requires || []) if (/^[a-z0-9-]+\/[a-z0-9-]+$/.test(req) && !cards.has(req)) errs.push(`${where}: requires unknown card "${req}"`);
  for (const key of Object.keys(card)) {
    if (key.startsWith("_")) continue;
    const allowed = ["id", "collection", "name", "kind", "summary", "skill", "source", "stages", "invoke", "command", "use_when", "avoid_when", "install", "detect", "requires", "conflicts", "context", "outputs", "alternatives", "members", "notes"];
    if (!allowed.includes(key)) errs.push(`${where}: unknown field "${key}"`);
  }
  return errs;
}

function indexRows(cards) {
  return [...cards.values()].filter((c) => !c._local && c.kind !== "skill-collection");
}

export function buildIndex(cards) {
  const rows = indexRows(cards);
  const lines = [
    "# Registry index",
    "",
    "Generated by `node scripts/considered.mjs index`. Do not edit by hand.",
    "",
    "Read only the section for your stage, then open the card at `resources/<id>.json`. `invoke: user` means only the user can start that skill, by typing its command.",
    "",
  ];
  for (const stage of STAGES) {
    const inStage = rows.filter((c) => c.stages.includes(stage)).sort((a, b) => a.id.localeCompare(b.id));
    if (!inStage.length) continue;
    lines.push(`## ${stage}`, "");
    for (const c of inStage) {
      const meta = [c.kind, c.invoke && c.invoke !== "n/a" ? `invoke: ${c.invoke}` : null].filter(Boolean).join(", ");
      lines.push(`- \`${c.id}\` (${meta}): ${c.summary}`);
    }
    lines.push("");
  }
  const collections = [...cards.values()].filter((c) => !c._local && c.kind === "skill-collection").sort((a, b) => a.id.localeCompare(b.id));
  if (collections.length) {
    lines.push("## Collections", "", "Install details for member skills live on the collection card.", "");
    for (const c of collections) lines.push(`- \`${c.id}\`: ${c.name}, ${c.members.length} skills. ${c.source.url} (${c.source.license})`);
    lines.push("");
  }
  return lines.join("\n");
}

function withCollection(card, cards, full) {
  if (!card.collection) return full ? card : brief(card);
  const parent = cards.get(card.collection);
  if (!parent) return card;
  const { members, stages, use_when, avoid_when, summary, detect, install, ...rest } = parent;
  const details = strip(rest);
  if (full) Object.assign(details, { install, detect });
  else details.install = "run show with --install for install routes";
  return { ...card, collection_details: details };
}

function brief(card) {
  if (!card.detect || !card.detect.skills || card.detect.skills.length <= 5) return card;
  const { detect, ...rest } = card;
  return { ...rest, detect: { ...detect, skills: `${detect.skills.length} names (show --install lists them)` } };
}

function strip(card) {
  const out = {};
  for (const [k, v] of Object.entries(card)) if (!k.startsWith("_")) out[k] = v;
  return out;
}

// ---------- scanning ----------

const CONTEXT_CANDIDATES = {
  agents: ["AGENTS.md", "CLAUDE.md", ".cursor/rules", ".github/copilot-instructions.md", "GEMINI.md"],
  state: [".considered/state.md"],
  product: ["PRODUCT.md", "docs/PRODUCT.md", "docs/product.md", "docs/product-decisions.md", "PRD.md", "docs/prd.md"],
  architecture: ["ARCHITECTURE.md", "docs/ARCHITECTURE.md", "docs/architecture.md", "docs/adr", "docs/decisions", "adr"],
  glossary: ["GLOSSARY.md", "CONTEXT.md", "UBIQUITOUS_LANGUAGE.md", "docs/GLOSSARY.md"],
  design: ["DESIGN.md", "docs/DESIGN.md", "docs/design.md", "docs/design-system.md"],
  positioning: [".agents/product-marketing.md", ".claude/product-marketing.md", ".agents/product-marketing-context.md", ".claude/product-marketing-context.md"],
  specs: ["docs/specs", "specs", "docs/rfcs"],
  readme: ["README.md", "readme.md"],
  ci: [".github/workflows", ".gitlab-ci.yml", ".circleci"],
  skills_lock: ["skills-lock.json"],
};

const STACK_MARKERS = [
  ["package.json", "Node.js/JavaScript"], ["go.mod", "Go"], ["pyproject.toml", "Python"], ["requirements.txt", "Python"],
  ["Cargo.toml", "Rust"], ["Gemfile", "Ruby"], ["composer.json", "PHP"], ["pubspec.yaml", "Dart/Flutter"],
  ["Package.swift", "Swift"], ["build.gradle", "JVM/Android"], ["build.gradle.kts", "JVM/Android"], ["pom.xml", "Java"],
  ["mix.exs", "Elixir"], ["deno.json", "Deno"], ["Dockerfile", "Docker"], ["docker-compose.yml", "Docker Compose"], ["compose.yaml", "Docker Compose"],
];

const NOTABLE_PACKAGES = {
  frameworks: ["next", "react", "vue", "nuxt", "svelte", "@sveltejs/kit", "astro", "@remix-run/react", "react-router", "solid-js", "@angular/core", "expo", "react-native", "electron", "@tauri-apps/api", "vite"],
  ui: ["tailwindcss", "@radix-ui/react-slot", "radix-ui", "@base-ui-components/react", "react-aria-components", "@mui/material", "@chakra-ui/react", "@mantine/core", "antd", "styled-components", "@emotion/react"],
  motion: ["motion", "framer-motion", "gsap", "@rive-app/react-canvas", "@rive-app/canvas", "lottie-react", "lottie-web", "@lottiefiles/dotlottie-react", "@formkit/auto-animate", "@react-spring/web", "animejs", "@animate-ui/react"],
  testing: ["vitest", "jest", "@playwright/test", "cypress", "@testing-library/react", "axe-core", "@axe-core/playwright", "storybook", "@storybook/react"],
  data: ["prisma", "@prisma/client", "drizzle-orm", "kysely", "typeorm", "mongoose", "@supabase/supabase-js", "firebase", "convex"],
  analytics: ["posthog-js", "@vercel/analytics", "mixpanel-browser", "@segment/analytics-next", "plausible-tracker"],
};

function skillDirs(projectDir) {
  const home = os.homedir();
  return [
    [path.join(projectDir, ".claude/skills"), "project", "claude-code", 2],
    [path.join(projectDir, ".agents/skills"), "project", "agents", 2],
    [path.join(home, ".claude/skills"), "user", "claude-code", 2],
    [path.join(home, ".agents/skills"), "user", "agents", 2],
    [path.join(home, ".codex/skills"), "user", "codex", 2],
    [path.join(home, ".config/agents/skills"), "user", "agents", 2],
    [path.join(home, ".cursor/skills"), "user", "cursor", 2],
    [path.join(home, ".gemini/skills"), "user", "gemini", 2],
    [path.join(home, ".copilot/skills"), "user", "copilot", 2],
    [path.join(home, ".claude/plugins"), "plugin", "claude-code", 8],
    [path.join(home, ".codex/plugins"), "plugin", "codex", 8],
  ];
}

function findSkillFiles(root, maxDepth, depth = 0, out = []) {
  if (depth > maxDepth || !isDir(root)) return out;
  let entries;
  try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const p = path.join(root, e.name);
    if (e.name === "SKILL.md" && (e.isFile() || e.isSymbolicLink())) out.push(p);
    else if (e.isDirectory() || (e.isSymbolicLink() && isDir(p))) findSkillFiles(p, maxDepth, depth + 1, out);
  }
  return out;
}

export function installedSkills(projectDir) {
  const found = new Map();
  for (const [dir, scope, agent, depth] of skillDirs(projectDir)) {
    for (const file of findSkillFiles(dir, depth)) {
      const { data } = parseFrontmatter(read(file));
      const name = data.name || path.basename(path.dirname(file));
      const plugin = scope === "plugin" ? (path.relative(dir, file).split(path.sep).find((s) => s !== "cache" && s !== "marketplaces") || "") : undefined;
      if (!found.has(name)) found.set(name, []);
      found.get(name).push({ scope, agent, path: file, ...(plugin ? { plugin } : {}) });
    }
  }
  const lock = readJson(path.join(projectDir, "skills-lock.json"));
  if (lock && typeof lock === "object") {
    const entries = lock.skills && typeof lock.skills === "object" ? Object.keys(lock.skills) : [];
    for (const name of entries) {
      if (!found.has(name)) found.set(name, []);
      found.get(name).push({ scope: "project", agent: "lockfile", path: "skills-lock.json" });
    }
  }
  return found;
}

function packageDeps(projectDir) {
  const deps = new Set();
  const visit = (file) => {
    const pkg = readJson(file);
    if (!pkg) return;
    for (const k of ["dependencies", "devDependencies", "peerDependencies"]) for (const d of Object.keys(pkg[k] || {})) deps.add(d);
  };
  visit(path.join(projectDir, "package.json"));
  for (const sub of ["apps", "packages"]) {
    const d = path.join(projectDir, sub);
    if (!isDir(d)) continue;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) visit(path.join(d, e.name, "package.json"));
  }
  return deps;
}

export function readState(projectDir) {
  const file = path.join(projectDir, ".considered", "state.md");
  const text = read(file);
  if (text === null) return null;
  const { data, body } = parseFrontmatter(text);
  const stages = {};
  for (const line of body.split("\n")) {
    const m = line.match(/^\|\s*([a-z-]+)\s*\|\s*([a-z/]+)\s*\|/);
    if (m && STAGES.includes(m[1])) stages[m[1]] = m[2];
  }
  const next = section(body, "Next action").trim().split("\n").filter((l) => l.trim())[0] || "";
  return { file, frontmatter: data, stages, next, lines: text.split("\n").length, text };
}

function section(body, heading) {
  const re = new RegExp(`^##\\s+${heading}\\s*$`, "m");
  const m = body.match(re);
  if (!m) return "";
  const rest = body.slice(m.index + m[0].length);
  const end = rest.search(/^##\s+/m);
  return end === -1 ? rest : rest.slice(0, end);
}

export function scan(projectDir, cards) {
  const result = { project: projectDir };
  const head = git(projectDir, ["rev-parse", "--short", "HEAD"]);
  result.git = head === null ? null : {
    head,
    branch: git(projectDir, ["rev-parse", "--abbrev-ref", "HEAD"]),
    commits: Number(git(projectDir, ["rev-list", "--count", "HEAD"]) || 0),
    uncommitted: (git(projectDir, ["status", "--porcelain"]) || "").split("\n").filter(Boolean).length,
  };
  result.stack = [...new Set(STACK_MARKERS.filter(([f]) => exists(path.join(projectDir, f))).map(([, s]) => s))];
  const deps = packageDeps(projectDir);
  result.packages = {};
  for (const [group, names] of Object.entries(NOTABLE_PACKAGES)) {
    const hit = names.filter((n) => deps.has(n));
    if (hit.length) result.packages[group] = hit;
  }
  if (exists(path.join(projectDir, "components.json"))) (result.packages.ui ||= []).push("shadcn/ui (components.json)");
  const ctx = {};
  for (const [slot, candidates] of Object.entries(CONTEXT_CANDIDATES)) {
    const hits = candidates.filter((c) => exists(path.join(projectDir, c)));
    if (hits.length) ctx[slot] = hits;
  }
  result.context = ctx;
  const agentsText = read(path.join(projectDir, "AGENTS.md")) || read(path.join(projectDir, "CLAUDE.md")) || "";
  result.agents_block = agentsText.includes("<!-- considered:start -->");
  const skills = installedSkills(projectDir);
  result.skills = Object.fromEntries([...skills.entries()].map(([n, locs]) => [n, locs.map((l) => `${l.scope}:${l.agent}${l.plugin ? `(${l.plugin})` : ""}`)]));
  const registryHits = [];
  for (const c of cards.values()) {
    if (c.kind === "skill-collection") continue;
    const names = c.skill ? [c.skill] : (c.detect?.skills || []);
    const pk = (c.detect?.packages || []).filter((p) => deps.has(p));
    const sk = names.filter((n) => skills.has(n));
    if (sk.length || pk.length) registryHits.push({ id: c.id, via: [...sk.map((s) => `skill:${s}`), ...pk.map((p) => `package:${p}`)] });
  }
  result.registry_installed = registryHits.sort((a, b) => a.id.localeCompare(b.id));
  result.duplicate_skills = [...skills.entries()].filter(([, locs]) => {
    const byAgent = new Map();
    for (const l of locs) {
      if (l.agent === "lockfile") continue;
      let real = l.path;
      try { real = fs.realpathSync(l.path); } catch {}
      if (!byAgent.has(l.agent)) byAgent.set(l.agent, new Set());
      byAgent.get(l.agent).add(real);
    }
    return [...byAgent.values()].some((s) => s.size > 1);
  }).map(([n]) => n);
  const state = readState(projectDir);
  result.state = state ? { profile: state.frontmatter.profile, last_commit: state.frontmatter.last_commit, updated: state.frontmatter.updated, stages: state.stages, next: state.next } : null;
  return result;
}

function printScan(r) {
  const out = [];
  out.push(`Project: ${r.project}`);
  out.push(r.git ? `Git: ${r.git.branch} @ ${r.git.head}, ${r.git.commits} commits, ${r.git.uncommitted} uncommitted changes` : "Git: not a repository");
  out.push(`Stack: ${r.stack.length ? r.stack.join(", ") : "nothing detected"}`);
  for (const [g, names] of Object.entries(r.packages)) out.push(`  ${g}: ${names.join(", ")}`);
  out.push("Context files:");
  const slots = Object.keys(CONTEXT_CANDIDATES);
  for (const s of slots) out.push(`  ${s}: ${r.context[s] ? r.context[s].join(", ") : "-"}`);
  out.push(`AGENTS.md block: ${r.agents_block ? "present" : "absent"}`);
  out.push(`Registry resources detected: ${r.registry_installed.length ? r.registry_installed.map((h) => `${h.id} [${h.via.join(", ")}]`).join("; ") : "none"}`);
  const others = Object.keys(r.skills).length;
  out.push(`Skills on disk: ${others} (${Object.keys(r.skills).slice(0, 40).join(", ")}${others > 40 ? ", ..." : ""})`);
  if (r.duplicate_skills.length) out.push(`Installed more than once for the same agent: ${r.duplicate_skills.join(", ")}`);
  out.push("Note: plugin or organisation skills that are not on disk will not appear here; check your own skill list.");
  if (r.state) {
    out.push(`State: profile=${r.state.profile}, last_commit=${r.state.last_commit}, updated=${r.state.updated}`);
    out.push(`  stages: ${Object.entries(r.state.stages).map(([k, v]) => `${k}=${v}`).join(", ")}`);
    out.push(`  next: ${r.state.next}`);
  } else out.push("State: no .considered/state.md");
  return out.join("\n");
}

// ---------- drift ----------

export function drift(projectDir) {
  const state = readState(projectDir);
  if (!state) return { error: "No .considered/state.md; nothing to compare against." };
  const last = state.frontmatter.last_commit;
  if (!git(projectDir, ["rev-parse", "HEAD"])) return { error: "Not a git repository." };
  if (!last || last === "none") return { error: "State file has no last_commit. Set it to the current HEAD at the end of this session." };
  if (git(projectDir, ["cat-file", "-e", `${last}^{commit}`]) === null) return { error: `last_commit ${last} is not in this repository (rebased or shallow clone?). Review recent history by hand.` };
  // Commits that only touch .considered/ are the workflow's own bookkeeping.
  const notOurs = ["--", ".", ":(exclude).considered"];
  const log = (git(projectDir, ["log", "--oneline", `${last}..HEAD`, ...notOurs]) || "").split("\n").filter(Boolean);
  const files = (git(projectDir, ["diff", "--name-only", `${last}..HEAD`, ...notOurs]) || "").split("\n").filter(Boolean);
  const mapped = contextPaths(state.text);
  const contextChanged = files.filter((f) => mapped.some((m) => f === m || f.startsWith(m.endsWith("/") ? m : m + "/")));
  const areas = {};
  for (const f of files) { const top = f.includes("/") ? f.split("/")[0] + "/" : f; areas[top] = (areas[top] || 0) + 1; }
  const uncommitted = (git(projectDir, ["status", "--porcelain"]) || "").split("\n").filter(Boolean);
  return { last_commit: last, commits: log, files: files.length, areas, context_changed: contextChanged, uncommitted: uncommitted.length };
}

function contextPaths(stateText) {
  const body = section(parseFrontmatter(stateText).body, "Context map");
  const paths = [];
  for (const line of body.split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 4 || cells[1] === "Knowledge" || /^-+$/.test(cells[1])) continue;
    for (const p of cells[2].split(/,\s*/)) if (p && !p.startsWith("(")) paths.push(p.replace(/`/g, ""));
  }
  return paths;
}

// ---------- state lint ----------

const SECRET_PATTERNS = [
  [/AKIA[0-9A-Z]{16}/, "AWS access key"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "GitHub token"],
  [/\bsk-(live|test|proj|ant)?[-_]?[A-Za-z0-9]{20,}/, "API secret key"],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, "Slack token"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\b(postgres|postgresql|mysql|mongodb(\+srv)?|redis):\/\/[^\s:@]+:[^\s@]+@/, "connection string with password"],
  [/\b(password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["']?[^\s"'`]{8,}/i, "inline credential"],
];

export function checkState(projectDir) {
  const problems = [];
  const warnings = [];
  const state = readState(projectDir);
  if (!state) return { problems: ["No .considered/state.md"], warnings };
  const fm = state.frontmatter;
  if (!PROFILES.includes(fm.profile)) problems.push(`profile "${fm.profile || ""}" must be one of ${PROFILES.join(", ")}`);
  if (!fm.last_commit) problems.push("front block is missing last_commit (use none outside git)");
  if (!fm.updated || !/^\d{4}-\d{2}-\d{2}$/.test(fm.updated)) problems.push("updated must be a YYYY-MM-DD date");
  if (state.lines > STATE_BUDGET) problems.push(`state file is ${state.lines} lines; budget is ${STATE_BUDGET}. Consolidate.`);
  const body = parseFrontmatter(state.text).body;
  for (const h of ["Context map", "Stages", "Next action"]) if (!new RegExp(`^##\\s+${h}\\s*$`, "m").test(body)) problems.push(`missing section "## ${h}"`);
  for (const line of section(body, "Stages").split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 4 || cells[1] === "Stage" || /^-+$/.test(cells[1])) continue;
    if (!STAGES.includes(cells[1])) problems.push(`unknown stage "${cells[1]}" in stage table`);
    if (!STATUSES.includes(cells[2])) problems.push(`stage ${cells[1]}: status "${cells[2]}" must be one of ${STATUSES.join(", ")}`);
    if (cells[2] === "done" && !cells[3]) warnings.push(`stage ${cells[1]} is done but has no evidence link`);
    if (cells[2] === "skipped" && !cells[4]) warnings.push(`stage ${cells[1]} is skipped without a reason`);
  }
  const notes = section(body, "Session notes").split("\n").filter((l) => /^\s*-\s+\d{4}-/.test(l));
  if (notes.length > 5) problems.push(`${notes.length} session notes; keep the newest five`);
  for (const line of section(body, "Context map").split("\n")) {
    const cells = line.split("|").map((c) => c.trim());
    if (cells.length < 5 || cells[1] === "Knowledge" || /^-+$/.test(cells[1])) continue;
    if (cells[3] === "planned") continue;
    for (const p of cells[2].split(/,\s*/)) {
      const clean = p.replace(/`/g, "");
      if (!clean || clean.startsWith("(") || /^https?:/.test(clean)) continue;
      if (!exists(path.join(projectDir, clean))) problems.push(`context map points to missing ${clean} (mark it planned or fix the path)`);
    }
  }
  const files = [[state.file, state.text]];
  for (const doc of ["PRODUCT.md", "DESIGN.md", "ARCHITECTURE.md", ".agents/product-marketing.md"]) {
    const p = path.join(projectDir, doc);
    const t = read(p);
    if (t === null) continue;
    files.push([p, t]);
    const n = t.split("\n").length;
    if (n > DOC_BUDGET && !doc.startsWith(".agents")) warnings.push(`${doc} is ${n} lines; budget is ${DOC_BUDGET}`);
  }
  for (const [file, text] of files) {
    const rel = path.relative(projectDir, file);
    text.split("\n").forEach((line, i) => {
      for (const [re, what] of SECRET_PATTERNS) if (re.test(line)) problems.push(`${rel}:${i + 1} looks like a ${what}. Remove it and rotate the secret if it was real.`);
      const lab = line.match(/^\s*-\s+\[([a-z]+)[^\]]*\]/);
      if (lab && !LABELS.includes(lab[1]) && !/^[xX ]$/.test(lab[1])) warnings.push(`${rel}:${i + 1} unknown label "${lab[1]}"`);
    });
  }
  return { problems, warnings };
}

// ---------- contributor checks ----------

export function checkSkill() {
  const problems = [];
  const text = read(path.join(SKILL_DIR, "SKILL.md"));
  if (!text) return ["SKILL.md missing"];
  const { data, body } = parseFrontmatter(text);
  const dirName = path.basename(SKILL_DIR);
  if (!data.name) problems.push("SKILL.md: name missing");
  else {
    if (data.name !== dirName) problems.push(`SKILL.md: name "${data.name}" must match folder "${dirName}"`);
    if (data.name.length > 64 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.name)) problems.push("SKILL.md: name must be 1-64 lowercase letters, digits and single hyphens");
  }
  if (!data.description) problems.push("SKILL.md: description missing");
  else if (data.description.length > 1024) problems.push(`SKILL.md: description is ${data.description.length} characters; limit is 1024`);
  if (data.compatibility && data.compatibility.length > 500) problems.push("SKILL.md: compatibility over 500 characters");
  const lines = text.split("\n").length;
  if (lines > 500) problems.push(`SKILL.md: ${lines} lines; the spec recommends under 500`);
  const refs = new Set();
  for (const m of text.matchAll(/`((?:references|registry|assets|scripts)\/[A-Za-z0-9_./-]+)`/g)) refs.add(m[1].replace(/[#].*$/, ""));
  for (const dir of ["references", "references/stages", "references/gates"]) {
    const d = path.join(SKILL_DIR, dir);
    if (!isDir(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith(".md")) {
      const t = read(path.join(d, f));
      for (const m of t.matchAll(/`((?:references|registry|assets|scripts)\/[A-Za-z0-9_./-]+\.(?:md|json|mjs))`/g)) refs.add(m[1]);
    }
  }
  for (const r of refs) {
    if (r.includes("<") || r.endsWith("/")) continue;
    if (!exists(path.join(SKILL_DIR, r))) problems.push(`broken reference: ${r}`);
  }
  if (body.includes("—") || body.includes("–")) problems.push("SKILL.md: contains em or en dashes (house style: use commas, colons or parentheses)");
  return problems;
}

export function checkRegistryRefs(cards) {
  // Registry ids mentioned in references must exist.
  const problems = [];
  const files = [];
  const collect = (d) => { if (!isDir(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) collect(p); else if (e.name.endsWith(".md")) files.push(p); } };
  collect(path.join(SKILL_DIR, "references"));
  const known = new Set(cards.keys());
  for (const f of files) {
    const t = read(f);
    for (const m of t.matchAll(/`((?:mattpocock|marketingskills)\/[a-z0-9-]+)`/g)) if (!known.has(m[1])) problems.push(`${path.relative(SKILL_DIR, f)}: unknown registry id ${m[1]}`);
  }
  return problems;
}

// ---------- commands ----------

function main(argv) {
  const args = parseArgs(argv);
  const cmd = args._[0];
  const projectDir = path.resolve(args.dir || process.cwd());
  if (!cmd || args.help || cmd === "help") { process.stdout.write(HELP); return 0; }

  if (cmd === "index") {
    const { cards } = loadRegistry(null);
    fs.writeFileSync(path.join(REGISTRY_DIR, "INDEX.md"), buildIndex(cards));
    console.log(`Wrote registry/INDEX.md (${indexRows(cards).length} resources)`);
    return 0;
  }

  if (cmd === "check") {
    const { cards, problems } = loadRegistry(null);
    for (const c of cards.values()) problems.push(...validateCard(c, cards));
    problems.push(...checkSkill(), ...checkRegistryRefs(cards));
    const current = read(path.join(REGISTRY_DIR, "INDEX.md"));
    if (current !== buildIndex(cards)) problems.push("registry/INDEX.md is out of date: run `node scripts/considered.mjs index`");
    if (problems.length) { for (const p of problems) console.log(`FAIL ${p}`); return 1; }
    console.log(`OK: ${cards.size} cards, SKILL.md and INDEX.md valid`);
    return 0;
  }

  const { cards, problems: loadProblems } = loadRegistry(projectDir);
  for (const p of loadProblems) console.error(`warning: ${p}`);

  if (cmd === "scan") {
    const r = scan(projectDir, cards);
    console.log(args.json ? JSON.stringify(r, null, 2) : printScan(r));
    return 0;
  }

  if (cmd === "list") {
    if (args.stage && !STAGES.includes(args.stage)) { console.error(`Unknown stage. Use one of: ${STAGES.join(", ")}`); return 2; }
    let rows = [...cards.values()].filter((c) => c.kind !== "skill-collection");
    if (args.stage) rows = rows.filter((c) => c.stages.includes(args.stage));
    if (args.kind) rows = rows.filter((c) => c.kind === args.kind);
    if (args.installed) {
      const hits = new Set(scan(projectDir, cards).registry_installed.map((h) => h.id));
      rows = rows.filter((c) => hits.has(c.id));
    }
    rows.sort((a, b) => a.id.localeCompare(b.id));
    for (const c of rows) console.log(`${c.id}  [${c.kind}${c.invoke && c.invoke !== "n/a" ? `, invoke: ${c.invoke}` : ""}${c._local ? ", local" : ""}]  ${c.summary}`);
    if (!rows.length) console.log("No matching resources.");
    return 0;
  }

  if (cmd === "show") {
    const id = args._[1];
    if (!id) { console.error("Usage: show <id>"); return 2; }
    const card = cards.get(id);
    if (!card) {
      const near = [...cards.keys()].filter((k) => k.includes(id)).slice(0, 8);
      console.error(`No card "${id}".${near.length ? ` Did you mean: ${near.join(", ")}?` : ""}`);
      return 1;
    }
    console.log(JSON.stringify(strip(withCollection(card, cards, Boolean(args.install))), null, 2));
    return 0;
  }

  if (cmd === "drift") {
    const d = drift(projectDir);
    if (d.error) { console.log(d.error); return 0; }
    console.log(`Since ${d.last_commit}: ${d.commits.length} commits, ${d.files} files changed, ${d.uncommitted} uncommitted changes`);
    for (const c of d.commits.slice(0, 20)) console.log(`  ${c}`);
    if (d.commits.length > 20) console.log(`  ... ${d.commits.length - 20} more`);
    if (Object.keys(d.areas).length) console.log(`Areas: ${Object.entries(d.areas).map(([k, v]) => `${k} (${v})`).join(", ")}`);
    console.log(d.context_changed.length ? `Context files changed outside the workflow: ${d.context_changed.join(", ")}. Read them before trusting the state file.` : "No context-map files changed.");
    return 0;
  }

  if (cmd === "check-state") {
    const { problems, warnings } = checkState(projectDir);
    for (const p of problems) console.log(`FAIL ${p}`);
    for (const w of warnings) console.log(`WARN ${w}`);
    if (!problems.length && !warnings.length) console.log("OK");
    return problems.length ? 1 : 0;
  }

  console.error(`Unknown command "${cmd}".\n`);
  process.stdout.write(HELP);
  return 2;
}

function isEntryPoint() {
  // Skills installers often symlink the skill folder, so compare real paths.
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  process.exitCode = main(process.argv.slice(2));
}
