# Rigor profiles

The profile sets how much each stage and gate demands. Propose one during discovery from what you see and what the user says, confirm it, and record it in the state file. Change it when the project changes (a prototype that gets real users becomes a `product`).

| Profile | Typical project | Expect |
| --- | --- | --- |
| `spike` | Answering one question in hours or a day; code will be thrown away | Problem in a sentence. No docs beyond the state file. Gates skipped except obvious security mistakes. |
| `prototype` | Demo, hackathon, investor or user test, internal tool for a few people | Problem and audience written down. One visual direction with two or three references. Happy-path tests on core logic. Accessibility basics. No marketing beyond a one-line pitch. |
| `product` | Real users, real data, maintained for months | Every stage considered. Requirements with acceptance criteria. ADRs for hard-to-reverse choices. Design tokens. Tests at seams, error states, accessibility to WCAG 2.2 AA, a security review of auth and data paths. Positioning before launch. |
| `critical` | Regulated data, payments, health, many users, or a team of several | Everything in `product`, plus threat modelling, performance budgets with measurements, audit logging, recovery plans, a release checklist, and explicit sign-off recorded for each gate. |

Signals that push the profile up: personal or financial data, health data, other people relying on it for work, more than one developer, public launch planned.

Money needs care. Taking payments through a provider such as Stripe or Paddle, where card data never touches your servers, points to `product`. Storing card data, holding customer funds, moving money between parties, or lending points to `critical`.

The profile describes the project. The work in front of you may need less: a marketing page in a `critical` product needs the UI and writing gates, not a threat model. Apply each gate to what the change touches.

Signals that keep it down: the user says it is throwaway, a deadline in hours, no users beyond the builder.

When the user picks a lower profile than the signals suggest, say which signal worries you once, then go with their choice and record it as `confirmed`.

## Per-stage expectations

Stage playbooks list "done when" by profile. As a rule:

- `spike`: only discover, problem (one line) and build apply. Mark the rest `n/a`.
- `prototype`: requirements, design-research and verify apply in light form. Architecture is a paragraph. Position and launch are usually `n/a` unless the prototype is for a pitch.
- `product` and `critical`: all stages apply. Skipping one needs a recorded reason.
