# Registry

One JSON file per resource in `resources/`. Members of a collection get their own file under `resources/<collection>/` so an agent can read one skill's card without loading the whole collection. `INDEX.md` is generated from the cards and grouped by stage.

`schema.json` describes the format. The helper script enforces it: `node scripts/considered.mjs check`.

## Card fields

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Kebab-case; equals the path under `resources/` without `.json`. Members are `<collection>/<skill>`. |
| `kind` | yes | `skill`, `skill-collection`, `design-platform`, `library` or `tool` |
| `summary` | yes | One sentence, 300 characters at most. Shown in the index. |
| `stages` | yes | Which of the ten stages this helps with |
| `use_when` | yes | Situations that call for it. Be specific; this is what the agent matches on. |
| `avoid_when` | no | Situations where it is the wrong choice, and what to use instead |
| `source` | top-level cards | `url`, `repo` (owner/name), `license`, `maintainer`, `trust` (`established`, `vendor`, `community`), `verified` (date someone last checked the source and install commands) |
| `invoke` | skills | `model` if the agent can start it, `user` if the skill disables model invocation, `n/a` otherwise |
| `command` | no | How the user starts it in Claude Code (`/name`). Codex uses `$name`. |
| `install` | skills | Routes for `claude-code`, `codex` and `other`, each with `commands`, optional `recommended` and `notes` |
| `detect` | no | `skills` (frontmatter names), `plugins`, `packages` (npm names), `files` |
| `requires`, `conflicts` | no | Prerequisites and known clashes. A `requires` entry shaped like a card id must exist. |
| `context` | no | `reads` and `writes`: project files the resource uses. This is how Considered hands over context. |
| `outputs`, `alternatives`, `notes` | no | What it produces, other card ids that do similar jobs, anything else worth knowing |

Collections hold the shared `source` and `install`, and list `members`. Member cards carry `collection` and their own `stages`, `use_when`, `invoke` and `context`.

## Adding a resource

1. Check it meets the bar in `CONTRIBUTING.md`.
2. Write the card. Verify the install commands yourself and set `verified` to today.
3. Run `node scripts/considered.mjs index` and `node scripts/considered.mjs check`.
4. If a stage playbook should mention it as a typical choice, add it there too.

## Project-local cards

Put cards in a project's `.considered/resources/` to add an in-house design system, internal skills or a preferred vendor. They follow the same format, appear in `list` and `show` marked `local`, and override a shipped card with the same id.
