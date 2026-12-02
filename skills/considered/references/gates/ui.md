# UI gate

Run when screens were added or changed. Look at the running interface (screenshots or a browser), not only the code. If you cannot run it or need approval to open a browser, check what the code shows and say the result comes from the code only. For each check, report pass, fail with the evidence, or n/a.

## Direction and consistency

- The screen follows the principles in `DESIGN.md`. Name any deviation.
- Colours, type sizes, spacing and radii come from tokens. Search the diff for hard-coded hex values, pixel sizes and arbitrary Tailwind values.
- Each component is used the same way everywhere: one primary button style, one modal pattern, one way to show errors.
- Hierarchy: on each screen, a person can tell in five seconds what it is for and what the main action is.

## Generic-AI-design tells

Fail the gate if any of these appear without a reason recorded in `DESIGN.md`:

- Purple-to-blue or multi-stop gradients on backgrounds, buttons or text.
- Glassmorphism, glows and blurred blobs used as decoration.
- A centred hero with a gradient headline, a subtitle and two buttons, followed by three icon-topped feature cards.
- Emoji or generic icons standing in for illustration or content.
- Everything in rounded cards with large shadows, including things that are not cards.
- Fade-up-on-scroll on every section; motion on app screens that delays work.
- Default font stack or Inter everywhere with no type scale decisions.
- Placeholder copy patterns: "Unlock the power of", "Seamless", "Revolutionize", "Elevate your".
- Fake social proof: logos, testimonials or numbers that are not real.
- Dashboards with decorative charts that answer no question in `PRODUCT.md`.

## States

- Loading, empty, error, partial and success states exist for each data view.
- Empty states explain what to do next.
- Errors say what went wrong and how to fix it, in the user's language.
- Destructive actions confirm or can be undone.

## Responsiveness and accessibility (quick pass)

- Works at 360px wide and on a large desktop without horizontal scroll or awkward stretching.
- Visible focus on every interactive element; logical tab order.
- Text contrast meets WCAG AA in every theme.
- Touch targets at least 24×24 CSS px (44 for primary mobile actions).
- Motion respects `prefers-reduced-motion`.

Run `references/gates/release.md` for the full accessibility check before release.

## By profile

- `prototype`: direction, the worst generic tells, states for the main flow, focus and contrast.
- `product`: everything above.
- `critical`: everything above, reviewed by a second person or agent with no context from the build session.
