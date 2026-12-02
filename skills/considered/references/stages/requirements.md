# Requirements

Agree what will be built, what will not, and how anyone will know each piece is done, before an agent writes the code. Agents build exactly what is asked and fill every gap with a guess.

## Gaps that matter

- **Scope without edges.** A feature list with no "not in this version" list grows until it ships late or not at all.
- **No acceptance criteria.** Without them, "done" means "the agent stopped". Each requirement needs an observable check.
- **Missing unhappy paths.** Empty states, errors, permissions, slow networks, bad input, and what happens to data on delete. Agents skip these unless they are written down.
- **Non-functional requirements left implicit.** Who can see what, how fast it must be, which devices and browsers, accessibility level, data retention, uptime, cost ceiling. Decide the ones that change the architecture now.
- **Undefined words.** If the user and the code use different words for the same thing, or one word for two things, bugs follow. Build a glossary as terms come up.
- **Work too big for one session.** Large efforts need to be broken into pieces with clear dependencies, or agents lose the thread.

## Resources

Pick by situation:

- `mattpocock/grill-with-docs` (user-invoked) for most new features: a structured interview that also writes `GLOSSARY.md` and ADRs. Requires `mattpocock/setup-matt-pocock-skills` once per repo.
- `mattpocock/to-spec` (user-invoked) after the interview, to turn the conversation into a spec on the configured tracker.
- `mattpocock/to-tickets` (user-invoked) to split a spec into tracer-bullet tickets with blocking edges.
- `mattpocock/wayfinder` (user-invoked) when the work is bigger than one agent session can hold and has many unresolved decisions.
- `mattpocock/to-questionnaire` (user-invoked) when a decision needs someone other than the user.
- `mattpocock/domain-modeling` (model-invoked) when the vocabulary is the main problem.

For `prototype`, a short list of must-haves with one acceptance check each, written into `PRODUCT.md`, is enough. Do not set up an issue tracker for a hackathon.

## Record

- Product-level requirements, out-of-scope list and non-functional requirements in `PRODUCT.md`, labelled.
- Feature specs and tickets where `to-spec`/`to-tickets` put them; link from `PRODUCT.md`.
- Terms in `GLOSSARY.md`.
- Open questions in the state file with what each blocks.

## Done when

- `prototype`: must-haves with one acceptance check each, and an out-of-scope list.
- `product`: the above, plus unhappy paths for each core flow, the non-functional requirements that affect architecture, and a glossary for domain terms.
- `critical`: the above, plus requirements traced to tickets, and sign-off recorded for security, privacy and compliance requirements.
