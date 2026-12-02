import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = path.join(ROOT, "skills", "considered");
const SCRIPT = path.join(SKILL, "scripts", "considered.mjs");
const lib = await import(SCRIPT);

function tmp(prefix = "considered-") {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function write(dir, rel, content) {
  const p = path.join(dir, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

function git(dir, ...args) {
  return execFileSync("git", args, { cwd: dir, encoding: "utf8", env: { ...process.env, GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@example.com", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@example.com" } }).trim();
}

function stateFile({ profile = "product", lastCommit = "none", extra = "", notes = 1, stageStatus = "todo" } = {}) {
  const noteLines = Array.from({ length: notes }, (_, i) => `- 2026-11-${String(10 + i).padStart(2, "0")} (claude-code): note ${i}.`).join("\n");
  return `---
profile: ${profile}
last_commit: ${lastCommit}
updated: 2026-12-02
considered_version: 0.1.0
---

# Project state

## Context map

| Knowledge | Location | Status |
| --- | --- | --- |
| Product | PRODUCT.md | present |
| Design | DESIGN.md | planned |

## Stages

| Stage | Status | Evidence | Note |
| --- | --- | --- | --- |
| discover | done | this file | |
| problem | ${stageStatus} | | |

## Next action

Run /grill-with-docs on the shift handover flow.

## Open questions

- [open] Which hospitals pilot first? Blocks: onboarding copy.

${extra}

## Session notes

${noteLines}
`;
}

test("shipped registry is valid and INDEX.md is current", () => {
  const { cards, problems } = lib.loadRegistry(null);
  assert.deepEqual(problems, []);
  const errors = [];
  for (const c of cards.values()) errors.push(...lib.validateCard(c, cards));
  assert.deepEqual(errors, []);
  const index = fs.readFileSync(path.join(SKILL, "registry", "INDEX.md"), "utf8");
  assert.equal(index, lib.buildIndex(cards));
});

test("SKILL.md meets the Agent Skills spec and house rules", () => {
  assert.deepEqual(lib.checkSkill(), []);
  const { data } = lib.parseFrontmatter(fs.readFileSync(path.join(SKILL, "SKILL.md"), "utf8"));
  assert.equal(data.name, "considered");
  assert.ok(data.description.length <= 1024);
});

test("registry ids mentioned in references all exist", () => {
  const { cards } = lib.loadRegistry(null);
  assert.deepEqual(lib.checkRegistryRefs(cards), []);
});

test("user-invoked Matt Pocock skills are marked so", () => {
  const { cards } = lib.loadRegistry(null);
  for (const id of ["grill-with-docs", "to-spec", "to-tickets", "wayfinder", "implement", "setup-matt-pocock-skills"]) {
    assert.equal(cards.get(`mattpocock/${id}`).invoke, "user", id);
  }
  for (const id of ["tdd", "grilling", "diagnosing-bugs", "code-review"]) {
    assert.equal(cards.get(`mattpocock/${id}`).invoke, "model", id);
  }
});

test("every marketing skill requires product-marketing except itself", () => {
  const { cards } = lib.loadRegistry(null);
  for (const c of cards.values()) {
    if (c.collection !== "marketingskills") continue;
    if (c.id === "marketingskills/product-marketing") assert.equal(c.requires, undefined);
    else assert.deepEqual(c.requires, ["marketingskills/product-marketing"], c.id);
  }
});

test("validateCard reports bad cards", () => {
  const cards = new Map();
  const bad = { id: "Bad_Id", kind: "widget", summary: "", stages: ["shipping"], use_when: [], _rel: "bad.json", extra: 1 };
  cards.set(bad.id, bad);
  const errs = lib.validateCard(bad, cards).join("\n");
  for (const needle of ["kebab-case", "kind must be", "missing summary", 'unknown stage "shipping"', "use_when", 'unknown field "extra"']) {
    assert.match(errs, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("project-local cards extend the registry", () => {
  const dir = tmp();
  write(dir, ".considered/resources/acme-design-system.json", JSON.stringify({
    id: "acme-design-system", kind: "library", summary: "Our in-house components.", stages: ["design-system"],
    use_when: ["Any UI work"], source: { url: "https://example.com", license: "Proprietary", verified: "2026-12-01" },
  }));
  const { cards } = lib.loadRegistry(dir);
  assert.ok(cards.get("acme-design-system")._local);
  assert.ok(cards.has("mattpocock/tdd"));
});

test("scan detects stack, context files, skills and duplicates", () => {
  const dir = tmp();
  const home = tmp("considered-home-");
  const prevHome = process.env.HOME;
  process.env.HOME = home;
  try {
    write(dir, "package.json", JSON.stringify({ dependencies: { next: "16.0.0", react: "19.0.0", "framer-motion": "11.0.0" }, devDependencies: { tailwindcss: "4.0.0", vitest: "3.0.0" } }));
    write(dir, "AGENTS.md", "# Rules\n<!-- considered:start -->\nx\n<!-- considered:end -->\n");
    write(dir, ".agents/product-marketing.md", "# Positioning\n");
    write(dir, "docs/adr/0001-postgres.md", "# ADR\n");
    write(dir, ".claude/skills/tdd/SKILL.md", "---\nname: tdd\ndescription: x\n---\n");
    write(home, ".claude/skills/tdd/SKILL.md", "---\nname: tdd\ndescription: x\n---\n");
    write(home, ".agents/skills/humanizer/SKILL.md", "---\nname: humanizer\ndescription: x\n---\n");
    const { cards } = lib.loadRegistry(dir);
    const r = lib.scan(dir, cards);
    assert.deepEqual(r.packages.frameworks, ["next", "react"]);
    assert.deepEqual(r.packages.motion, ["framer-motion"]);
    assert.deepEqual(r.context.positioning, [".agents/product-marketing.md"]);
    assert.deepEqual(r.context.architecture, ["docs/adr"]);
    assert.equal(r.agents_block, true);
    const ids = r.registry_installed.map((h) => h.id);
    assert.ok(ids.includes("mattpocock/tdd"));
    assert.ok(ids.includes("humanizer"));
    assert.ok(ids.includes("motion"), "framer-motion maps to the motion card");
    assert.deepEqual(r.duplicate_skills, ["tdd"]);
    assert.equal(r.state, null);
  } finally {
    process.env.HOME = prevHome;
  }
});

test("check-state passes a clean file", () => {
  const dir = tmp();
  write(dir, "PRODUCT.md", "# Product\n- [confirmed 2026-12-01] Night-shift nurses.\n");
  write(dir, ".considered/state.md", stateFile());
  const { problems, warnings } = lib.checkState(dir);
  assert.deepEqual(problems, []);
  assert.deepEqual(warnings, []);
});

test("check-state catches secrets, bad statuses, missing files and too many notes", () => {
  const dir = tmp();
  const fakeKey = ["AKIA", "ABCDEFGHIJKLMNOP"].join("");
  write(dir, ".considered/state.md", stateFile({ profile: "enterprise", stageStatus: "finished", notes: 7, extra: `Deploy key: ${fakeKey}` }));
  write(dir, "PRODUCT.md", "- [maybe] something\n");
  fs.rmSync(path.join(dir, "PRODUCT.md"));
  const { problems } = lib.checkState(dir);
  const all = problems.join("\n");
  assert.match(all, /profile "enterprise"/);
  assert.match(all, /status "finished"/);
  assert.match(all, /AWS access key/);
  assert.match(all, /7 session notes/);
  assert.match(all, /missing PRODUCT\.md/);
});

test("check-state warns about unknown labels in docs", () => {
  const dir = tmp();
  write(dir, "PRODUCT.md", "- [maybe] something\n");
  write(dir, ".considered/state.md", stateFile());
  const { warnings } = lib.checkState(dir);
  assert.match(warnings.join("\n"), /unknown label "maybe"/);
});

test("drift reports commits and context files changed since last_commit", () => {
  const dir = tmp();
  git(dir, "init", "-q", "-b", "main");
  write(dir, "PRODUCT.md", "# Product\n");
  write(dir, "src/app.ts", "export {}\n");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "start");
  const base = git(dir, "rev-parse", "--short", "HEAD");
  write(dir, ".considered/state.md", stateFile({ lastCommit: base }));
  write(dir, "PRODUCT.md", "# Product\n- [confirmed 2026-12-02] changed audience\n");
  write(dir, "src/app.ts", "export const x = 1\n");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "change audience");
  const d = lib.drift(dir);
  assert.equal(d.commits.length, 1);
  assert.ok(d.context_changed.includes("PRODUCT.md"));
  assert.equal(d.areas["src/"], 1);
});

test("drift explains when there is no baseline", () => {
  const dir = tmp();
  git(dir, "init", "-q", "-b", "main");
  write(dir, ".considered/state.md", stateFile());
  write(dir, "a", "a");
  git(dir, "add", ".");
  git(dir, "commit", "-q", "-m", "a");
  assert.match(lib.drift(dir).error, /no last_commit/);
});

test("CLI runs when the skill folder is reached through a symlink", () => {
  const dir = tmp();
  const link = path.join(dir, "considered");
  fs.symlinkSync(SKILL, link, "dir");
  const out = execFileSync("node", [path.join(link, "scripts", "considered.mjs"), "list", "--stage", "verify"], { encoding: "utf8" });
  assert.match(out, /playwright/);
});

test("CLI runs end to end", () => {
  const out = execFileSync("node", [SCRIPT, "list", "--stage", "design-research"], { encoding: "utf8" });
  assert.match(out, /mobbin/);
  assert.match(out, /refero/);
  assert.match(out, /nicelydone/);
  const show = JSON.parse(execFileSync("node", [SCRIPT, "show", "mattpocock/tdd"], { encoding: "utf8" }));
  assert.equal(show.collection_details.source.repo, "mattpocock/skills");
  assert.equal(show.collection_details.detect, undefined, "brief by default");
  const full = JSON.parse(execFileSync("node", [SCRIPT, "show", "mattpocock/tdd", "--install"], { encoding: "utf8" }));
  assert.ok(full.collection_details.install["claude-code"]);
  assert.ok(full.collection_details.detect.skills.includes("tdd"));
});
