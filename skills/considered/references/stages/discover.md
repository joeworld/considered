# Discover

Work out what this project is, how far along it is, and what already exists, before recommending anything. This stage is cheap. Do it fully even when the user is in a hurry; keep the report short.

## Look

1. Run `node <skill>/scripts/considered.mjs scan`. Without the script, read: the README, `AGENTS.md`/`CLAUDE.md`, the package manifests, the top-level folders, `docs/`, and `git log --oneline -20`.
2. Check your own list of available skills.
3. Read whatever existing docs the scan found for product, design, architecture, glossary and marketing. Skim; do not summarise them back to the user.
4. Check the project can run: dependencies declared, entry points present (a Next.js app needs its layout and global CSS, for example), a documented run command. A project that does not start is the first gap to report.
5. Read `assets/templates/state.md` and `assets/templates/agents-block.md` so you can describe the setup accurately.

## Work out

- Is this an empty folder, an idea with a few files, a working prototype, or a product in use?
- The stack, and anything already chosen that constrains later stages (UI framework, component library, animation library, hosting).
- Which stages already have evidence. A `docs/adr/` folder means architecture work has happened; a `.agents/product-marketing.md` means positioning has been started; a component library with tokens means part of the design system exists.
- Which specialist skills are already installed, and whether two routes installed the same collection.
- The rigor profile the signals suggest (`references/profiles.md`).
- Whether the domain is high stakes. Health, money held or moved directly, children, legal, safety-critical or personal data at scale change what matters first: where real data may live, which laws and standards apply (for example GDPR, HIPAA, the NHS DSPT, PCI DSS), who must approve it, and a rule that real data never enters development or test environments. Raise these before anything else.

## Tell the user

Short bullets, one or two lines each:

- what you think the project is and its maturity (and anything stopping it from running)
- which stages look done, partial or missing, with the evidence
- for high-stakes domains, the constraint that comes first
- the profile you suggest and the signal behind it
- the setup: `.considered/state.md`, the `AGENTS.md` block, and which existing files you will adopt
- the first stage you would work on

End with one question: whether to go ahead with that setup and profile. The user can correct either in their answer.

## Set up (after agreement)

1. If the folder is not a git repository, propose `git init` as part of the setup; drift detection and `last_commit` depend on it.
2. Create `.considered/state.md` from the template. Fill the context map with real paths, including files that do not exist yet but are planned (mark them `planned`).
3. Add the agents block. If `AGENTS.md` exists, put it there. If only `CLAUDE.md` exists, put it in `CLAUDE.md`. If neither exists, create `AGENTS.md` with the block and a `CLAUDE.md` containing `@AGENTS.md`, so Claude Code and other agents both see it.
4. Fill the stage table. Mark stages `done` only with linked evidence; mark obviously irrelevant ones `n/a` with a reason.
5. Write the next action so another agent can act on it cold: what to do, with which skill, and which files hold the context. Do not write "run /to-spec on this conversation"; a later session will not have the conversation.

Do not create `PRODUCT.md`, `DESIGN.md` or `ARCHITECTURE.md` yet. They get created by the stage that has something confirmed to put in them.

## Empty folder

There is nothing to scan, so do not report on stages. Ask how serious the project is (throwaway, demo, real users, regulated) together with anything the idea already implies, such as patient data. Then propose the profile and setup in your next reply and move to `problem`.

## Done when

The user has agreed the profile, the state file exists, and the next action is set.
