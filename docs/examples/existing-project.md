# Example: an existing project

A small team has a Next.js invoicing app called Ledgerly with one landing page. They have never used Considered. One of them asks:

> Our landing page looks like every other AI startup. Make it better and add some nice animation.

## What happens first

This is a focused task, so Considered does not start with a setup questionnaire. It runs `scan`:

```text
Stack: Node.js/JavaScript
  frameworks: next, react
  ui: tailwindcss, shadcn/ui (components.json)
  motion: framer-motion
  testing: vitest
Context files:
  product: -
  design: -
  positioning: -
AGENTS.md block: absent
State: no .considered/state.md
```

It loads the design-research playbook and reads the UI gate's list of generic-design tells to diagnose the page.

## The reply

It answers the request before anything else:

- The page has the usual tells: a purple-to-blue gradient, glass cards with heavy shadows, a centred hero with two buttons over three icon cards, an emoji in the headline, fade-up on every section, and stock phrases ("Unlock the Power of", "Seamlessly", "Elevate your").
- "Loved by thousands" and "AI-Powered" have nothing behind them in the repo.
- More animation will not fix it. The motion that is there (every card fading up) is part of the problem.
- `components.json` points to `app/globals.css`, which does not exist, and there is no `app/layout.tsx`, so Tailwind probably is not loading. That gets fixed first.

Then it proposes a direction, in two steps:

1. Positioning, briefly. The README says who Ledgerly is for (freelance designers and developers) and what it does (time log to paid invoice). That is enough to write a sharper hero, and the `product-marketing` skill can turn it into `.agents/product-marketing.md` for later copy work.
2. Two or three references from Refero for landing pages that show the product instead of describing it. Considered offers to open Refero in the browser, and asks first.

For motion it keeps the library already installed (framer-motion, now published as `motion`) and suggests one meaningful animation: a time log turning into an invoice in the hero, with a reduced-motion fallback. It recommends removing the scroll fade-ups.

It ends with the setup offer in one line: create `.considered/state.md` and an `AGENTS.md` pointer so the next session starts from what was decided.

## After agreement

Once the team picks a direction, Considered records it in `DESIGN.md` (framing, references with what to take from each, principles, a "do not" list including "no gradient backgrounds, no fade-up on scroll"), builds the page with tokens instead of hard-coded colours, and runs the UI and writing gates before calling it done. The writing gate sends the copy through Humanizer.

## Compared with no skill

Without Considered, an agent given the same prompt in the same repo rewrote the page immediately: a new palette, a new tagline it made up, a looping invoice animation, and fade-up on scroll kept from the original. The result was competent, but nobody agreed the direction, the copy rested on nothing, and one of the generic tells survived the redesign.
