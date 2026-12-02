# Motion and interaction

Motion should make an interface easier to understand or feel more responsive. It should never make a frequent action slower or exist only to look impressive.

## First, decide whether a library is needed

Most product motion is covered by CSS transitions, CSS animations and the View Transitions API: hover and press feedback, panels opening, list items appearing, page transitions in supporting frameworks. Start there (`css-native-motion`) unless one of these is true:

- elements animate in and out of the DOM with exit animations (React state-driven)
- shared-element or layout animations (an item expanding into a detail view, reordering lists)
- gestures: drag, swipe, spring physics
- scroll-linked storytelling or timelines with many coordinated steps
- interactive illustrations or animated characters with state machines
- designer-authored animations exported from a design tool

Check the project's dependencies first. If a motion library is already installed, use it unless it cannot do the job; two motion libraries in one app is a smell. If `framer-motion` is installed, keep it; suggest moving imports to `motion/react` only when that code is being changed anyway.

When two rows below apply, the job decides, not the framework: a choreographed scroll story in a Vue app still points to `gsap`.

## Choosing a library

| Need | Recommend | Why |
| --- | --- | --- |
| React UI motion: presence, layout, gestures, springs | `motion` | The standard for React (formerly Framer Motion; `framer-motion` imports move to `motion/react`). Declarative, small for basic use, good reduced-motion support. Also has vanilla JS and Vue APIs. |
| Ready-made animated components on shadcn/Tailwind | `motion-primitives` or `animate-ui` | Copy-in components built on Motion and Tailwind. You own the code. Animate UI adds animated Radix, Base UI and React Aria primitives. Check Animate UI's licence (MIT with Commons Clause: fine in a product, not for reselling the components). |
| Scroll-driven storytelling, complex timelines, SVG morphing, framework-agnostic | `gsap` | Most capable timeline and scroll engine (ScrollTrigger). Free for commercial use under its own standard licence, not an OSI licence. Imperative; use the `@gsap/react` hook in React. |
| Interactive, stateful illustrations, animated mascots, designer-driven assets | `rive` | Designers build state machines in the Rive editor; small runtime files; responds to input. Needs a designer and the Rive editor (a hosted product). |
| Designer-exported animations from After Effects | `lottie` | Plays existing Lottie JSON. Do not choose it for new work if Rive is an option; files are larger and not interactive. |
| Lists that add, remove and reorder with no code change | `auto-animate` | One line, almost no API surface. Good for prototypes and simple dashboards. |
| Vue or Svelte apps | built-in transitions first, then `motion` (Vue) or `gsap` | Both frameworks ship transition systems that cover most UI needs. |
| Product promo videos | `video-shotcraft` | Video, not UI motion. See the launch stage. |

## Rules to record in DESIGN.md

- Durations: about 100 to 200 ms for feedback and small UI changes, 200 to 400 ms for larger transitions. Nothing a user triggers often should take longer.
- Easing: ease-out for entering, ease-in for leaving, springs for direct manipulation.
- Respect `prefers-reduced-motion`: replace movement with opacity changes or no animation.
- Animate `transform` and `opacity`. Avoid animating layout properties on large elements.
- One motion personality across the product; define it once (tokens for duration and easing) and reuse it.
- No motion on page load that delays reading the content.

## Anti-patterns

- Every card fading up as you scroll on an app screen.
- Bouncy springs on business software where users repeat actions hundreds of times a day.
- Parallax and scroll-jacking on pages people need to read or scan.
- Adding GSAP to animate a dropdown.
- Installing a library for one effect CSS can do.
