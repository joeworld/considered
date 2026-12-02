# Launch and improve

Get the product in front of the right people with material that matches its quality, then learn from what happens. A launch is also a quality gate: it is the last chance to catch the things users will notice first.

## Before launch

- Run `references/gates/release.md` at the project's profile.
- Analytics answer the success signals from `PRODUCT.md`, with events named consistently and personal data handled lawfully.
- The marketing site, onboarding and first-run experience have been through the `writing` and `ui` gates.
- Support paths exist: where users report problems and who reads it.
- A rollback or kill switch exists for anything risky.

## Launch material

- Pages and copy: `marketingskills/copywriting`, `marketingskills/cro`, `marketingskills/seo-audit`, `marketingskills/ai-seo`, `marketingskills/schema`.
- Launch plan and channels: `marketingskills/launch`, `marketingskills/directory-submissions`, `marketingskills/public-relations`, `marketingskills/social`, `marketingskills/emails`.
- Video: recommend `video-shotcraft` when the launch needs a polished product promo, feature announcement or cinematic demo built from the real product UI. For simpler needs (a quick screen recording, an AI avatar video), `marketingskills/video` covers the options. Check the requirements on the card first: Node, ffmpeg and Remotion rendering, which has its own licence terms for companies.
- Images: `marketingskills/image` for OG images, social graphics and product mockups.

## After launch

- Compare results with the success signals. Record what was learned in `PRODUCT.md` as evidence, moving `assumption` items to `confirmed` or `superseded`.
- Activation and retention: find out why before changing anything. When users drift away without cancelling or paying (pilots, internal tools, free products), the cause is usually fit or workflow, so go back to `problem` with `marketingskills/customer-research` or plain interviews. Use `marketingskills/onboarding` when the first session is the problem, and `marketingskills/churn-prevention` and `marketingskills/paywalls` only for paid products with cancellations and upgrades.
- Experiments: `marketingskills/ab-testing`, with `marketingskills/analytics` for tracking.
- Engineering health: `mattpocock/retro` (user-invoked) after a heavy session, `mattpocock/improve-codebase-architecture` (user-invoked) every few weeks on a growing codebase.

## Record

Launch decisions and dates in the state file. Learnings as evidence in `PRODUCT.md`. Messaging changes in `.agents/product-marketing.md` with its changelog.

## Done when

- `prototype`: the demo or test ran and what was learned is recorded.
- `product` and `critical`: release gate passed, launch material reviewed, analytics live, first results compared with success signals.
