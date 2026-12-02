# Contributing

Thanks for helping. Most contributions fall into one of three kinds: a new or corrected registry resource, a change to how the orchestrator behaves, or a fix to the helper script.

## Registry resources

A resource earns a card when it meets all of these:

- It does a job no existing card does, or does it clearly better for a common situation. Say which in the pull request.
- It is maintained: recent commits or releases, and issues get answers.
- Its licence allows the use Considered recommends, and the card states it accurately, including unusual terms (Commons Clause, source-available, paid tiers, company licences).
- Install commands are verified by you on at least one agent, and `verified` is set to that date.
- `use_when` and `avoid_when` are specific enough that an agent can tell it apart from its neighbours.

Skills that need secrets, send data to third parties, or run code at install time can still be listed, but the card must say so in `requires` or `notes`.

Do not copy another project's skill content into this repository. Cards point to the source.

Process: add the card under `skills/considered/registry/resources/`, run

```bash
node skills/considered/scripts/considered.mjs index
```

```bash
node skills/considered/scripts/considered.mjs check
```

```bash
node --test tests/considered.test.mjs
```

and open a pull request.

## Behaviour changes

Changes to `SKILL.md`, stage playbooks, gates or the memory rules change what agents do in real projects. For these:

- Keep `SKILL.md` as a router. Detail belongs in `references/`, loaded only when needed.
- Run the evaluation scenarios in `evals/` that your change touches, before and after, and summarise the difference in the pull request. Add a scenario if none covers your change.
- Prefer a specific check over a principle. "Fail the gate if every section fades up on scroll" is testable; "use motion tastefully" is not.

## Writing style

Prose for people (README, docs, cards) should read as written by a careful person. If you have the [Humanizer](https://github.com/blader/humanizer) skill, run your text through it. In short: no em dashes, no "not X but Y", no bold labels on every list item, sentence-case headings, and no claims you cannot support.

## Helper script

`skills/considered/scripts/considered.mjs` has no dependencies and must run on Node.js 18. Keep it that way. Add a test in `tests/` for any behaviour change.

## Reporting problems

Open an issue with the agent you used, what you asked, what Considered did, and what you expected. Transcripts help; remove anything private first.
