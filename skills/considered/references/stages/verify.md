# Verify

Check that the work does what was agreed, holds up when things go wrong, and is usable by everyone it is for. Run before merging significant work and before any release.

## Checks

Load the gates that apply and run them at the project's profile:

- `references/gates/engineering.md` for every code change of substance.
- `references/gates/ui.md` when screens changed.
- `references/gates/writing.md` when user-facing text changed.
- `references/gates/release.md` before a release or launch.

Then check the work against its acceptance criteria one by one, by running the app or the tests, not by reading the code and assuming.

## Practices

- Exercise the unhappy paths: empty data, slow network, permission denied, invalid input, double submit, back button.
- Use the app with a keyboard only, then at 200% zoom, then on a narrow phone width.
- Run automated accessibility checks, then check what they cannot: focus order, meaningful labels, announcements of dynamic changes.
- Measure performance where it matters to the user (first load on a mid-range phone, the slowest common query). Compare with a budget if one exists.
- Review security-sensitive paths by reading them: authentication, authorisation on every data access, input handling, secrets, logging of personal data.

## Resources

- `mattpocock/code-review` (model-invoked) for a two-axis review (standards and spec) of the diff.
- `vercel-web-design-guidelines` to audit UI code against interface guidelines.
- `playwright` for end-to-end checks of critical flows.
- `axe-core` for automated accessibility checks, in tests or the browser.
- `lighthouse` for performance, accessibility and SEO audits of pages.
- `mattpocock/diagnosing-bugs` (model-invoked) when a check fails and the cause is unclear.

## Record

Gate results in the state file: gate, date, pass or fail, and a link to evidence (CI run, report, issue). Failures become tickets or `open` items with what they block.

## Done when

- `prototype`: the happy path works, obvious errors are handled, basic keyboard and contrast checks pass.
- `product`: all applicable gates pass or have recorded, user-accepted exceptions.
- `critical`: the above, with sign-off recorded per gate and evidence linked.
