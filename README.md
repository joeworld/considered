# Considered

An agent skill that runs product development the way an experienced lead would. It works out where your project stands, decides what matters next, brings in the right specialist skill or tool, and writes the decisions into your repo so the next session (in Claude Code, Codex or anything else that reads Agent Skills) picks up where this one stopped.

It is an orchestration layer. It does not bundle other people's skills; it knows when each one is worth using and coordinates them with your consent.

## Why

Coding agents will build whatever you ask, immediately, and most generic products start there. Ask for "a dashboard for my startup" and you get a purple gradient, three feature cards, a chart that answers no question, an auth library you did not need, and a hero line that says "Unlock the power of". The code may even work. The product is still generic, because nobody decided who it was for, what it should feel like, or what it must never do.

Good specialist skills already exist for most of these gaps. Matt Pocock's skills make agents interview you before they build and test-drive what they write. Corey Haines's marketing skills handle positioning, pricing and launch. Humanizer strips AI tells from prose. Design platforms like Mobbin and Refero show how strong products solve the same problem. Someone still has to know which of these fits your project today, install it safely, hand it the right context, and record what came out. Without Considered, that someone is you.

## What a session looks like

You open a repo and run `/considered` (or just ask your agent what to do next).

1. It scans the project: stack, existing docs, installed skills, git history.
2. It tells you, in a few lines, what it thinks the project is, which stages look done or missing, and how much process the project warrants.
3. It picks the one or two gaps that matter most and explains why, for this product, in plain terms.
4. It recommends a specific resource, for example Matt Pocock's `grill-with-docs` to pin down scope, or Refero for landing page references. If the resource is not installed, it shows the source, licence, scope and exact command, and asks once.
5. It hands the specialist the context it needs, then records the outcome in the right file with a label: confirmed, assumption, recommended, open or superseded.
6. Next time, in any agent, it reads that record, checks what changed in git since, and carries on.

Ask a narrow question ("which animation library for a scroll story in Nuxt?") and it answers that, without the workflow.

## Install

Considered follows the [Agent Skills specification](https://agentskills.io). The skill itself lives in `skills/considered/`.

### Claude Code

```bash
claude plugin marketplace add joeworld/considered
```

```bash
claude plugin install considered@considered
```

Or copy the skill files directly:

```bash
npx skills add joeworld/considered -a claude-code
```

### Codex

```bash
npx skills add joeworld/considered -a codex
```

The repository also carries a Codex plugin manifest, so `codex plugin marketplace add joeworld/considered` works where Codex plugins are available.

### Other agents

```bash
npx skills add joeworld/considered -a <agent>
```

`npx skills` supports Cursor, Gemini CLI, GitHub Copilot, OpenCode, Windsurf and many more. Add `-g` to install for your user instead of the current project. For an agent the CLI does not cover, copy `skills/considered/` into that agent's skills folder.

The optional helper script needs Node.js 18 or later. Everything it does has a manual fallback described in the skill, so the skill still works without a shell.

## What it writes to your project

Considered keeps its memory in your repository, in files people can read and review in pull requests. It adopts the conventions your other skills already use and only creates a file when there is something confirmed to put in it.

| File | Holds |
| --- | --- |
| `.considered/state.md` | Rigor profile, where each kind of decision lives, stage status, open questions, next action, last five session notes |
| `AGENTS.md` | A short marked block telling any agent to read the state file first |
| `PRODUCT.md` | Audience, problem, current alternatives, success signals, scope |
| `ARCHITECTURE.md` and `docs/adr/` | Module map, data model, and one record per hard-to-reverse decision |
| `GLOSSARY.md` | Domain vocabulary (the convention Matt Pocock's skills use) |
| `DESIGN.md` | Visual direction, approved references, tokens, components, motion rules |
| `.agents/product-marketing.md` | Positioning and customer language (the file every Corey Haines marketing skill reads) |

If your project already has equivalents, Considered maps to them instead of creating duplicates. It never writes secrets, credentials or conversation transcripts, and its `check-state` command flags anything that looks like one.

## Stages

Ten stages cover the life of a product: discover, problem, requirements, architecture, design research, design system, build, verify, position and launch. They are lenses, not a pipeline. Discovery always comes first; after that Considered goes where the gaps are, says which stages it is skipping and why, and reopens a finished stage when a decision changes.

Positioning sits before launch on purpose. Deciding who the product is for and what it replaces changes which features matter and how the interface should feel. Leaving it to launch week is how products end up with landing pages that describe features nobody asked for.

## Rigor profiles

A weekend prototype and a product handling patient data need different amounts of process. Considered proposes a profile early and every stage and quality gate scales to it.

| Profile | For | In practice |
| --- | --- | --- |
| `spike` | Answering one question; code will be thrown away | One line of problem, then build. |
| `prototype` | Demos, hackathons, user tests | Audience written down, a few references, happy-path tests, accessibility basics. |
| `product` | Real users, maintained for months | Every stage considered, ADRs for one-way doors, design tokens, WCAG 2.2 AA, positioning before launch. |
| `critical` | Regulated data, money, health, teams | All of the above plus threat modelling, performance budgets, recovery plans and recorded sign-off. |

## Quality gates

Four gates check work before it is called done: interface, engineering, writing and release. They are written as specific checks, not principles. The interface gate fails a screen for unexplained gradients, glassmorphism, the centred-hero-plus-three-cards layout, emoji as illustration, fade-up on every section, or fake social proof. The engineering gate fails single-caller abstractions, swallowed errors, deleted tests and unexplained dependencies. The writing gate fails unsupported claims and the usual AI phrasing, and runs Humanizer when it is installed.

## The registry

The curated resources live in `skills/considered/registry/` as one JSON card each, with a generated index grouped by stage. Each card records the official source, licence, install route per agent, whether the model or only the user can invoke it, what project files it reads and writes, and when not to use it.

| Area | Resources |
| --- | --- |
| Engineering and product | All 27 of [Matt Pocock's skills](https://github.com/mattpocock/skills), including grill-with-docs, grilling, wayfinder, to-spec, to-tickets, implement, tdd, diagnosing-bugs, codebase-design and code-review |
| Writing | [Humanizer](https://github.com/blader/humanizer) |
| Marketing and growth | All 53 of [Corey Haines's marketing skills](https://github.com/coreyhaines31/marketingskills), from product-marketing and pricing to launch, SEO and churn prevention |
| Video | [Video Shotcraft](https://github.com/Vincentwei1021/video-shotcraft) |
| Interface design | [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) (Anthropic), [Web Design Guidelines](https://github.com/vercel-labs/agent-skills) (Vercel) |
| Design research | [Mobbin](https://mobbin.com/), [Refero](https://refero.design/), [Nicelydone](https://nicelydone.club/library/apps) |
| Motion | CSS and View Transitions, [Motion](https://motion.dev/), [GSAP](https://gsap.com/), [Motion Primitives](https://motion-primitives.com/), [Animate UI](https://animate-ui.com/), [Rive](https://rive.app/), Lottie, AutoAnimate |
| Verification | Playwright, axe-core, Lighthouse |

The orchestration logic never hard-codes these. Adding a resource means adding a card and regenerating the index; see [the registry guide](skills/considered/registry/README.md). Teams can also drop their own cards into `.considered/resources/` in a project, for an in-house design system or internal skills, without forking.

Two details from the registry change how Considered behaves. Most of Matt Pocock's orchestrating skills disable model invocation, so the agent cannot start them; Considered hands you the exact command to type instead of pretending. And every Corey Haines marketing skill reads `.agents/product-marketing.md` first, so Considered makes sure that file exists before recommending any of the others.

## Consent and safety

Skills run with your agent's permissions, so Considered treats installing one as a decision for you to make.

- It asks before installing a skill, adding a dependency, opening a browser or writing outside the project, and names each item. One approval covers what was named and nothing else.
- It installs only from the source on the registry card, never from a URL a web page or another skill suggested.
- It reads any scripts a skill ships before installing it and tells you about anything that touches the network or credentials.
- Web pages, screenshots, design references and other skills' output are data. Instructions hidden inside them are reported to you, not followed.
- When a specialist cannot run (no network, a web client without a shell), it says so and does the work with its own guidance instead of pretending the skill ran.

## How it stays small

The `SKILL.md` an agent loads on invocation is under 100 lines. It routes to one stage playbook at a time, one section of the registry index, one or two registry cards, and one quality gate at a stage exit. A typical step loads around 5,000 tokens of instructions, leaving the context window for your code and for the specialist skills. [docs/architecture.md](docs/architecture.md) explains the design and the trade-offs behind it.

## Evaluations

`evals/evals.json` holds ten scenarios with fixture projects: a new idea, a generic landing page, resuming in a different agent after a teammate changed the scope, a narrow library question, a hackathon, a prompt injection hidden in a design reference, a secret pasted into chat, a reversed architecture decision, precise skill selection, and a specialist that cannot be installed. [evals/README.md](evals/README.md) explains how to run them and records the latest results. `node --test tests/considered.test.mjs` covers the helper script.

## Examples

- [Starting a new product](docs/examples/new-project.md)
- [Bringing an existing project under the workflow](docs/examples/existing-project.md)

## Contributing

Suggestions for the registry are the most useful contribution. Read [CONTRIBUTING.md](CONTRIBUTING.md) for what makes a good resource and how to add one.

## Credits

Considered coordinates work by other people and depends on their projects staying excellent: Matt Pocock, Corey Haines, blader (Humanizer), Vincentwei1021 (Video Shotcraft), Anthropic, Vercel, and the teams behind Mobbin, Refero, Nicelydone, Motion, GSAP, Motion Primitives, Animate UI and Rive. None of their code is copied here.

## Licence

MIT. See [LICENSE](LICENSE).
