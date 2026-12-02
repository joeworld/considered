# Example: starting a new product

A founder opens an empty folder and asks Claude Code for help. This walkthrough shows what Considered does over the first few sessions. Replies are shortened.

## Session 1: an idea in an empty folder

> I want to build an app that helps night-shift nurses hand over patients to the day shift. Help me start it properly.

The folder is empty, so there is nothing to scan. Considered notices the idea implies patient data, which changes what matters first, and asks one question:

> The folder is empty, so we start from the idea. A handover tool will probably hold patient information, and that decides a lot: where data may live, which rules apply (in the UK, the NHS Data Security and Protection Toolkit), and who in the hospital must approve it.
>
> Will this be used with real patients' information, or is it a prototype with made-up patients for now?

The founder says it will be piloted on a real ward. Considered proposes the `critical` profile and the setup in its next reply: `git init`, `.considered/state.md`, an `AGENTS.md` with a pointer block, and a `CLAUDE.md` containing `@AGENTS.md`. After a yes, it creates those three files and nothing else.

## Session 1, continued: the problem stage

Considered loads `references/stages/problem.md` and works through it with the founder, one question at a time: which wards, how handover works today (printed SBAR sheets and a whiteboard), what goes wrong (30 to 45 minutes, details lost), and what would show it works (handover under 20 minutes on a pilot ward).

It recommends Matt Pocock's `grill-with-docs` for the requirements interview. The skills are not installed, so it asks once:

> To agree scope before anything is built, I'd use Matt Pocock's `grill-with-docs`, which interviews you and writes `GLOSSARY.md` and decision records as it goes. Source: github.com/mattpocock/skills (MIT). For Claude Code the maintained route is the plugin: `claude plugin install mattpocock-skills@claude-plugins-official`. It also needs `/setup-matt-pocock-skills` once in this repo. Install?

At the end of the session, `PRODUCT.md` exists with labelled lines:

```markdown
## Audience

- [confirmed 2026-11-20] Charge nurses and staff nurses on medical and surgical wards in mid-size NHS hospitals, handing over 6 to 12 patients each at 7:30.

## Success signals

- [assumption] Handover drops under 20 minutes on a pilot ward within a month. Check: time three handovers before and after on the pilot ward.
```

The state file's next action is written so any agent can act on it cold:

```markdown
## Next action

Run the requirements interview for the SBAR note and ward list (`grill-with-docs`, user-invoked), using PRODUCT.md for audience and problem. Then write the spec with `to-spec`.
```

## Session 2: architecture

The founder runs `/grill-with-docs`. It writes `GLOSSARY.md` (handover, SBAR, acuity) and ADR-0001 choosing PostgreSQL. Considered records the hosting question as `open`, blocked on data residency, and sets the architecture stage to `active`.

## Session 3: a different agent

A week later the founder opens the project in Codex. A teammate has since narrowed the pilot to intensive care. Considered reads `AGENTS.md`, follows the pointer to the state file, and runs `drift`:

```text
Since 154a3e5: 1 commits, 2 files changed, 0 uncommitted changes
  ca545f5 Narrow pilot to ICU; add ventilator settings type
Context files changed outside the workflow: PRODUCT.md. Read them before trusting the state file.
```

Its reply leads with what changed and what it breaks: the agreed scope was for ward nurses, so the spec should wait until the ICU differences are checked. It also notices Matt Pocock's skills were installed for Claude Code only, offers the Codex install, and translates the command to `$grill-with-docs`.
