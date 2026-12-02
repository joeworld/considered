# Engineering gate

Run on any substantial code change before calling it done. Read the diff and run the project's checks. Report pass, fail with evidence, or n/a for each item.

## Correctness

- The project's check command (tests, types, lint) passes. Paste the failing output if it does not.
- Each acceptance criterion for the change is covered by a test or has been checked by running the app, and you can say which.
- Tests exercise behaviour through public interfaces. Tests that only assert mocks were called, or that mirror the implementation, do not count.
- No tests were deleted, skipped or weakened to make the suite pass.

## Structure

- The change respects module boundaries in `ARCHITECTURE.md`. Name any new dependency between modules.
- No new abstraction with a single caller, no interface with a single implementation unless a test needs the seam, no configuration for things that never vary.
- No speculative generality: plugin systems, event buses, repositories wrapping an ORM that already abstracts the database, factories for one class.
- Names follow `GLOSSARY.md`.
- Dead code, commented-out code and debugging output are gone.

## Dependencies

- Each new dependency has a stated reason, an acceptable licence, recent maintenance, and does something the stack cannot already do.
- Lockfile updated; no unexplained version jumps.

## Failure handling

- Errors are handled where they can be acted on and propagated otherwise. No empty `catch` blocks, no logging-and-continuing when the state is now wrong.
- External calls have timeouts; retries are only on idempotent operations.
- User-facing errors are helpful and leak no internals.
- Inputs from users, files, APIs and model output are validated at the boundary.

## Security basics

- No secrets in code, config committed to git, logs or test fixtures.
- Authorisation is checked on every data access, server-side.
- Queries are parameterised; output is escaped for its context.

## By profile

- `spike`: secrets and obvious security mistakes only.
- `prototype`: checks pass, happy-path tests on core logic, no secrets, no new dependency without a reason.
- `product`: everything above.
- `critical`: everything above, plus a review by a second agent or person without the build session's context (`mattpocock/code-review` runs reviewers in fresh sub-agents).
