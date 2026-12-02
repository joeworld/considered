# Architecture

Choose a structure that fits the product's real requirements and the team that will maintain it, and write down the choices that are expensive to reverse. Agents tend to either over-engineer (microservices, queues and abstractions for a CRUD app) or grow an unstructured ball of mud. Both come from deciding nothing on purpose.

## Gaps that matter

- **Stack chosen by habit.** Check the stack against the requirements: where it runs, who maintains it, what data it holds, how it is paid for. Prefer what the user already knows unless a requirement rules it out.
- **No module boundaries.** Decide the few big parts and which may depend on which. Deep modules with small interfaces are easier for agents to work in and to test.
- **Data model by accident.** The core entities, their relationships, ownership and lifecycle (including deletion) should be explicit before the first migration.
- **Unrecorded one-way doors.** Database, auth approach, tenancy model, hosting, public API shape and anything involving money or personal data. Each gets an ADR.
- **Dependencies added freely.** Every dependency is code you now maintain and a supply-chain risk. Ask what the platform or an existing dependency already does.
- **No feedback loops.** Types, a test runner, a linter and a way to run the app locally in one command. Agents produce much better code when they can check their own work.

## Resources

- `mattpocock/codebase-design` (model-invoked) for module boundaries and interfaces.
- `mattpocock/improve-codebase-architecture` (user-invoked) for an existing codebase that has grown messy.
- `mattpocock/domain-modeling` (model-invoked) for the data model and vocabulary, and for writing ADRs.
- `mattpocock/prototype` (model-invoked) to test a risky technical idea cheaply before committing to it.
- `mattpocock/research` (model-invoked) for facts about a library, API or platform limit that need primary sources.
- `mattpocock/setup-matt-pocock-skills` once per repo if the engineering skills will be used.

## Check against

- Can a new developer (or agent) run the app and the tests with one documented command?
- Does each module have one reason to change?
- Can every one-way door be explained in two sentences with the alternative that was rejected?
- Is there a dependency that the standard library, the framework or an existing package already covers?
- For `critical`: where are the trust boundaries, what is the threat model, and how is the system restored after data loss?

## Record

- `ARCHITECTURE.md` from `assets/templates/ARCHITECTURE.md`: a short overview, the module map with dependency rules, the data model summary, and links to ADRs.
- One ADR per hard-to-reverse decision in `docs/adr/`.
- Commands and conventions agents must follow go in `AGENTS.md`, not `ARCHITECTURE.md`.

## Done when

- `spike`: n/a.
- `prototype`: a paragraph in the state file or `ARCHITECTURE.md` naming the stack and how to run it.
- `product`: `ARCHITECTURE.md` with module boundaries and data model, ADRs for each one-way door, one-command run and test.
- `critical`: the above, plus a threat model, trust boundaries, backup and restore plan, and observability decisions.
