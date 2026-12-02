# Design system and UX

Turn the confirmed direction into decisions that every screen will follow: tokens, components, flows and motion. Without this, each screen an agent builds drifts a little, and the product ends up inconsistent.

Needs a confirmed direction in `DESIGN.md`. If there is none, go to `design-research` first.

## Decide

- **Tokens.** Colour (with roles: background, surface, text, muted, border, accent, danger, success, and their dark-mode values), type scale, spacing scale, radius, shadow, breakpoints. Use the project's mechanism: Tailwind theme, CSS custom properties, a tokens file. Keep the palette small; most good products use one accent.
- **Components.** Start from what the stack already has (shadcn/ui, Radix, a native component set). List the components the key flows need and how each behaves in its states: default, hover, focus, active, disabled, loading, empty, error.
- **Information architecture.** Navigation model, page hierarchy, and where each requirement lives. Sketch the key flows as steps before building them.
- **Content.** Voice for UI text (buttons, errors, empty states), aligned with the brand voice in `.agents/product-marketing.md` if it exists.
- **Accessibility.** Contrast that meets WCAG 2.2 AA for both themes, visible focus, keyboard paths through each flow, touch target sizes, reduced-motion behaviour.
- **Motion.** See `references/motion.md` to decide whether the product needs a motion library at all, which one, and the rules for using it.

## Gaps that matter

- Tokens that exist but are bypassed by hard-coded values.
- Components with only the default state designed.
- More than one way to do the same thing (two button styles for primary actions, two modal patterns).
- Motion added for decoration, slowing down frequent actions.
- Dark mode added late as an inversion.

## Resources

- `anthropic-frontend-design` while building components and screens to the agreed direction.
- `vercel-web-design-guidelines` to review UI code against interface guidelines (accessibility, forms, focus, motion).
- `mattpocock/prototype` (model-invoked) to try two or three radically different layouts for a flow before committing.
- Motion libraries per `references/motion.md`: `motion`, `gsap`, `motion-primitives`, `animate-ui`, `rive`, `auto-animate`, `lottie`, `css-native-motion`.
- `marketingskills/onboarding` and `marketingskills/signup` for activation flows.

## Record

In `DESIGN.md`: tokens (or a link to the token file, which is the source of truth), the component inventory with state coverage, flow outlines, UI voice rules, accessibility commitments, and motion principles. Record the motion library choice as a labelled decision with its reason.

## Done when

- `prototype`: a small token set in code and the key flow built from it, with focus and error states.
- `product`: full token set including dark mode if planned, component inventory with all states, flows for the core jobs, motion rules, accessibility commitments.
- `critical`: the above, plus an accessibility review of the key flows with assistive technology.
