# Working on Considered

Considered is an Agent Skill that orchestrates product development. The skill is in `skills/considered/`; everything else in the repository supports it (docs, evals, tests, plugin manifests).

## Read first

- `docs/architecture.md`: why the skill is shaped the way it is. Do not undo a decision there without saying why.
- `skills/considered/SKILL.md`: the router. Keep it under 120 lines; detail belongs in `references/`.
- `skills/considered/registry/README.md`: the card format.

## Commands

| Command | What it does |
| --- | --- |
| `node skills/considered/scripts/considered.mjs check` | Validates every card, `SKILL.md` and that `INDEX.md` is current. CI runs it. |
| `node skills/considered/scripts/considered.mjs index` | Regenerates `registry/INDEX.md` after card changes |
| `node --test tests/considered.test.mjs` | Unit tests for the helper script |
| `node evals/setup.mjs <fixture> <dir>` | Prepares an eval workspace |

Run `check` and the tests before saying work is done.

## Rules

- The helper script has no dependencies and runs on Node.js 18. Keep it that way.
- Never copy external skills' content into the repo. Cards point to sources.
- When you change a card, verify the install command and update `source.verified`.
- Behaviour changes to `SKILL.md`, playbooks or gates need an eval run (see `evals/README.md`) before and after, summarised in the pull request.
- Prose for people goes through the `humanizer` skill: no em dashes, sentence-case headings, no bold labels on list items, no unsupported claims.
- Ask the owner before committing, pushing, tagging or publishing anything.
