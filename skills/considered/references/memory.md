# Project knowledge base

The project holds the memory, in version-controlled files that any agent or person can read. Your own memory system may keep notes about the user; facts about the product belong in the repo.

## Files

Use what the project already has. Create a file only when there is something confirmed or worth tracking to put in it.

| Knowledge | Default file | Adopt instead if present |
| --- | --- | --- |
| Agent instructions and conventions | `AGENTS.md` (with `CLAUDE.md` containing `@AGENTS.md`) | existing `CLAUDE.md`, `.cursor/rules/`, `.github/copilot-instructions.md` |
| Workflow state | `.considered/state.md` | none; this file is ours |
| Product vision, audience, problems, requirements | `PRODUCT.md` | `docs/product*.md`, a PRD, a spec folder |
| Architecture overview | `ARCHITECTURE.md` | `docs/architecture*.md` |
| Individual technical decisions | `docs/adr/NNNN-title.md` | `docs/decisions/`, an existing ADR folder |
| Domain vocabulary | `GLOSSARY.md` | `CONTEXT.md`, `UBIQUITOUS_LANGUAGE.md` |
| Visual direction, references, tokens, motion | `DESIGN.md` | `docs/design*.md`, a design-system package README |
| Positioning, audience language, competitors | `.agents/product-marketing.md` | `.claude/product-marketing.md` (offer to move it) |
| Feature specs and tickets | wherever `to-spec` and `to-tickets` are configured | `docs/specs/`, the issue tracker |

Two of these defaults are other skills' conventions: `GLOSSARY.md` and `docs/adr/` come from Matt Pocock's engineering skills, and `.agents/product-marketing.md` is the context file every Corey Haines marketing skill reads first. Keeping to them means those skills pick up your context with no handoff.

Record the actual locations in the context map at the top of the state file. A returning agent reads the map instead of searching.

Templates are in `assets/templates/`. Copy the skeleton, then delete any section you have nothing true to put in.

## Labels

Every recorded decision, requirement or claim carries one label:

- `confirmed`: the user agreed to it. Add the date: `confirmed 2026-12-02`.
- `assumption`: believed true, not yet checked. Say what would check it.
- `recommended`: your proposal, waiting for the user.
- `open`: a question that blocks something. Say what it blocks.
- `superseded`: replaced. Keep one line pointing at the replacement, then remove it on the next consolidation unless it explains a later decision.

Write the label in brackets at the start of the line: `- [confirmed 2026-12-02] Postgres is the primary store (ADR-0003).`

Only the user moves something to `confirmed`. Silence is not confirmation.

## The state file

`.considered/state.md` follows `assets/templates/state.md`. It has a fixed shape so the script and other agents can read it:

- A front block with `profile`, `last_commit`, `updated` and `considered_version`.
- The context map.
- The stage table: stage, status, evidence (a link), note. Statuses: `todo`, `active`, `done`, `skipped`, `n/a`, `revisit`.
- Next action: one concrete step, who does it, the skill if one is involved, and the files that hold its context. It must work for an agent with no memory of this conversation.
- Open questions: each with what it blocks.
- Resources in use: registry id, the agent it is installed for, scope and method, when it was last used.
- Session notes: the last five, newest first, two lines each at most.

Budgets: the state file stays under 150 lines; `PRODUCT.md`, `DESIGN.md` and `ARCHITECTURE.md` under 300 lines each. When a file passes its budget, consolidate before adding.

## Writing rules

- Write the decision and the reason in a sentence or two. Leave out the discussion that led there.
- Link instead of copying. If an ADR explains a decision, `ARCHITECTURE.md` gets one line and the link.
- Update in place. When a decision changes, edit the line, mark the old one `superseded`, and set any stage that depended on it to `revisit`.
- One fact, one home. If you find the same fact in two files, keep it in the file the table above assigns and link from the other.
- Never record secrets, tokens, connection strings, customer data or personal details. Write where a secret lives ("the Stripe key is in 1Password, vault Eng") only if the user asks you to.
- No generic advice. "Use semantic HTML" is not project knowledge; "Tables in the admin area need keyboard row navigation because support staff work without a mouse" is.

## Resume

When `.considered/state.md` exists:

1. Read `AGENTS.md`, then the state file. Read other files only when the next action needs them.
2. Run `node <skill>/scripts/considered.mjs drift` (or `git log <last_commit>..HEAD --stat -- . ':(exclude).considered'`). If commits touched files in the context map, or touched code that a `confirmed` decision governs, read those changes before trusting the notes. Work out what each change affects: a narrowed audience can invalidate agreed scope, a pending spec, or design research.
3. Check the resources in use against this agent. An install recorded for Claude Code is not available in Codex, and the reverse. Translate commands for the current agent (Claude Code `/name`, Codex `$name`) and say when a specialist is missing here.
4. Run `check-state` if the file looks long or messy, and fix what it reports.
5. Report the status in five lines or fewer: the profile, which stages are done, what changed since last time and what it affects, any open question that blocks progress, and the next action (adjusted if drift or this agent's resources make the recorded one wrong). If the user asked a question, answer it first and put the status after.
6. Do not re-ask anything recorded as `confirmed`. Do re-ask an `assumption` once the work depends on it.
7. If the user tells you something the state file contradicts (a pilot that the file says has not started, a decision the file says is open), ask which is current before acting on either.

## When to write

- Write at once anything that follows mechanically from facts already confirmed: a dependent stage set to `revisit` after a confirmed decision changed, a context-map path that moved.
- Hold anything that needs the user's judgement until they answer, and say in your reply what you will record.
- At the end of each session, set `last_commit` to the current `HEAD` (or `none` outside git), update `updated`, write a session note naming the agent, and drop the oldest note if there are more than five.

## The AGENTS.md block

Agents that have never heard of Considered still read `AGENTS.md`, and Claude Code reads `CLAUDE.md`. On first setup, and with the user's agreement, add the block from `assets/templates/agents-block.md` between its markers. Keep it under ten lines. Update only the text between the markers; never rewrite the rest of the user's file. If the project has `CLAUDE.md` and no `AGENTS.md`, put the block in `CLAUDE.md`. If it has neither, create `AGENTS.md` with the block and a `CLAUDE.md` containing `@AGENTS.md`.

## Consolidation

Run this when a file passes its budget, when the user asks, or every fifth session:

1. Remove `superseded` lines that no later decision refers to.
2. Merge duplicate facts into their assigned file.
3. Move long reasoning into an ADR and leave a link.
4. Check that every `assumption` still has a way to be checked, and ask about any older than a month.
5. Check that links in the context map still resolve.
