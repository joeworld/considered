# Build

Implement in small, verified steps that follow the decisions already made. This is where most agents start; by now there should be little left to guess.

## Before writing code

- Is there an agreed spec, ticket or acceptance check for this piece? If not, go back to `requirements`, at least briefly.
- Does `AGENTS.md` list the commands to run, test and lint? If not, add them; agents need them to check their own work.
- Does the change touch a `confirmed` decision? If it would contradict one, stop and raise it with the user.

## Practices

- **Test first at the seams.** Write a failing test through a public interface, make it pass, then refactor. Test behaviour, not implementation details.
- **Vertical slices.** Build one flow end to end (UI, API, data, test) before widening. A thin working slice reveals integration problems early.
- **Small commits.** One idea per commit, using the project's commit convention.
- **Errors are features.** Each slice handles its failure cases: validation messages a person can act on, retries where safe, no swallowed exceptions, no stack traces shown to users.
- **No new dependency without a reason.** If you need one, say why the existing stack cannot do it, check its maintenance and licence, and ask.
- **Follow the design system.** Use tokens and existing components; do not invent a new variant inside a feature.
- **Run the checks** the project defines before saying something is done, and report failures with their output.

## Resources

- `mattpocock/tdd` (model-invoked) for red-green-refactor.
- `mattpocock/implement` (user-invoked) to build from a spec or tickets with TDD at agreed seams and a review at the end.
- `mattpocock/implement-spec` (user-invoked) to implement a whole spec on one branch with parallel subagents.
- `mattpocock/diagnosing-bugs` (model-invoked) for hard bugs and performance regressions.
- `mattpocock/code-review` (model-invoked) to review a diff against standards and spec.
- `mattpocock/pr` (model-invoked) for pull request descriptions.
- `mattpocock/wizard` (model-invoked) for steps only a human can perform (credentials, dashboards, cutovers).
- `mattpocock/handoff` (user-invoked) when a session ends mid-task and another agent will continue.
- `humanizer` for UI copy, docs and PR text.

## Record

Decisions made while building that are hard to reverse get an ADR. New terms go in `GLOSSARY.md`. Update the state file's next action as slices complete. Do not log progress line by line; git history does that.

## Done when

A stage that is mostly ongoing work is `active` while building. Mark it `done` for a milestone when its acceptance checks pass and the `engineering` gate has been run at the project's profile.
