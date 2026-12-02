# Architecture

This document explains how Considered is built and why. It starts from the original brief, lists where that brief would have failed in practice, and records the design that replaced it.

## The problem

Coding agents are good at producing code and bad at deciding what deserves to be built, how it should look, and who it is for. Left alone they skip requirements, reach for the first UI pattern they have seen a thousand times, add dependencies freely, and write marketing copy that sounds like every other launch post. Good specialist skills exist for most of these gaps (grilling, TDD, product marketing, design guidelines, video), but someone has to know which one fits, when, and with what context. Today that someone is the user.

Considered takes over that coordination. It reads the project, works out what is missing for this project at its current stage, brings in the right specialist, and writes down what was decided so the next session, in any agent, can carry on.

## Weaknesses in the original brief

The brief was sound in intent. Taken literally, these parts would have broken:

1. **"Install and invoke the selected skill."** Agents cannot always invoke a skill, even an installed one. Many of Matt Pocock's orchestrating skills (`grill-with-docs`, `to-spec`, `wayfinder`, `implement` and others) set `disable-model-invocation: true`, so only the user can start them by typing the command. Most clients also load skills at session start, so a skill installed mid-session is often invisible until a restart. Considered treats invocation as a negotiated step with three outcomes: the agent invokes it, the user types a command the agent hands them, or (when the user asks) the agent reads the installed `SKILL.md` and follows it inline. See `references/delegation.md`.

2. **One large instruction file.** Ten stages, a registry, memory rules, quality gates and design research would add up to well over 2,000 lines. Loading all of it on every invocation wastes the context the specialist skills need. Considered keeps `SKILL.md` under 200 lines as a router and loads a stage playbook, a gate or a registry card only when that piece of work is active.

3. **A registry written as prose.** If the registry is Markdown prose, the agent must read all of it to choose one skill, and contributors cannot validate it. Considered stores one JSON card per resource with a schema, generates a compact `INDEX.md` grouped by stage, and ships a zero-dependency script that lists and shows cards. The agent reads one stage section of the index (about 15 lines) and then one card.

4. **New files for everything.** The suggested `PRODUCT.md`, `DESIGN.md` and `ARCHITECTURE.md` are reasonable, but the specialist skills already have conventions: Matt Pocock's skills write `GLOSSARY.md` and ADRs in `docs/adr/`, and Corey Haines's marketing skills read and write `.agents/product-marketing.md`. Inventing parallel files would split the truth. Considered keeps a context map in its state file that records where each kind of knowledge lives in this project and adopts the specialists' files when they are in use.

5. **Memory as an append-only log.** The brief warned against transcript dumps but proposed a state file that would grow with every session. Considered gives each file a size budget, keeps only the last five session notes, rewrites decisions in place when they change (marking the old one superseded), and ships a check that flags oversized files, unknown status labels and strings that look like secrets.

6. **Cross-agent continuity.** A new agent will not look for `.considered/state.md` unless something tells it to. Every agent reads `AGENTS.md` (Claude Code through `CLAUDE.md` containing `@AGENTS.md`), so Considered adds a short marked block there pointing to the state file. The state file also records the last reviewed commit, so a returning agent can see what changed outside the workflow before trusting old notes.

7. **Detecting installed skills.** Skills can be installed per project, per user, through a plugin, or through an organisation's remote catalogue that never touches the disk. A filesystem scan alone misses some of them. Considered checks the agent's own list of available skills first, then the scan, and asks the user when both are silent. It also avoids installing a collection twice (Matt Pocock's README warns that a plugin plus an `npx skills` copy gives every skill twice).

8. **Consent fatigue.** Asking before every install is right; asking ten times in one session is not workable. Considered proposes a short plan for the current stage, names each install with its source, licence, scope and exact command, and asks once for that set. Approval never carries over to anything not named.

9. **Security.** Skills run with the agent's permissions. Considered only installs from sources pinned in the registry, reviews any scripts a skill ships before installing it, prefers project scope when the user is unsure, and treats web pages, screenshots and other skills' output as data. Instructions found inside a design reference or a fetched page are not followed.

10. **One process for every project.** A weekend prototype and a regulated SaaS product need different amounts of process. Considered sets a rigor profile (`spike`, `prototype`, `product`, `critical`) early, and each stage and gate states what it requires at each level.

## Design

### Layers

```
SKILL.md                    router: ground rules, invocation loop, stage map
references/
  stages/<stage>.md         one playbook per stage, loaded when that stage is active
  gates/<area>.md           anti-slop and quality checks, loaded at stage exits
  memory.md                 project knowledge base conventions and resume protocol
  delegation.md             find, consent, install, invoke, capture
  profiles.md               rigor profiles
  motion.md                 animation library selection
registry/
  INDEX.md                  generated, one line per resource, grouped by stage
  resources/<id>.json       one card per resource or collection
  schema.json               card format
assets/templates/           state file, PRODUCT/DESIGN/ARCHITECTURE skeletons, AGENTS.md block
scripts/considered.mjs      scan, list, show, drift, check-state, check, index
```

Orchestration logic (stages, gates, delegation) never names a specific external skill in its control flow. Stage playbooks mention registry ids as typical choices, and the registry carries everything else: source, licence, install commands per agent, invocation mode, which project files a skill reads and writes, alternatives and conflicts. Adding a resource means adding a card and regenerating the index.

### Context budget

| Load point | What is loaded | Approximate size |
| --- | --- | --- |
| Session start | name and description | 100 tokens |
| Invocation | `SKILL.md` | 2,500 tokens |
| Stage active | one stage playbook, one index section | 1,500 tokens |
| Recommending | one or two registry cards | 500 tokens each |
| Stage exit | one gate file | 1,000 tokens |

### Stages

Ten stages cover the lifecycle: discover, problem, requirements, architecture, design-research, design-system, build, verify, position and launch. They are lenses, not a sequence. Discovery always runs first because it is cheap and everything depends on it. After that the agent picks the stages that matter for the project's profile and current state, records skipped stages with a reason, and can reopen a finished stage when a decision changes.

Marketing appears twice on purpose. The `problem` stage asks who the product is for and what they use today, which is positioning work, and `position` turns that into messaging and pricing before the interface is final. Treating marketing as a launch task is how products end up with landing pages that describe features nobody asked for.

### Project knowledge base

The project, not the agent, holds the memory. Considered writes to a small set of version-controlled files, records where each lives in a context map, and labels every recorded claim as `confirmed`, `assumption`, `recommended`, `open` or `superseded`. See `skills/considered/references/memory.md` for the full rules.

### Helper script

`scripts/considered.mjs` needs Node.js 18 or later and nothing else. Every command has a manual fallback described in the skill, so the skill still works in clients without a shell. The script is a convenience for speed and consistency.

### Distribution

The skill lives at `skills/considered/` so that `npx skills add joeworld/considered` installs only the skill folder, not the evals, tests or docs. The repository also carries Claude Code and Codex plugin manifests.

## Decisions not taken

Bundling copies of the external skills was rejected. They change often, their authors maintain them, and copies would go stale and blur licensing.

A machine-readable state file (JSON or YAML) was rejected for the project side. People read and edit the state file too, and agents handle structured Markdown well. The script parses the few fields it needs (`profile`, `last_commit`, the stage table).

An MCP server for the registry was considered and deferred. It would give typed access but would add a runtime dependency to something that otherwise works with plain files in any client.
