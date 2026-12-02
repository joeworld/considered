---
profile: critical
last_commit: SETUP_FILLS_THIS
updated: 2026-11-24
considered_version: 0.1.0
---

# Project state

Maintained by the Considered skill. Read this before starting work; keep it under 150 lines.

## Context map

| Knowledge | Location | Status |
| --- | --- | --- |
| Agent instructions | AGENTS.md | present |
| Product | PRODUCT.md | present |
| Architecture decisions | docs/adr/ | present |
| Architecture overview | ARCHITECTURE.md | planned |
| Glossary | GLOSSARY.md | present |
| Design | DESIGN.md | planned |
| Positioning | .agents/product-marketing.md | planned |
| Specs and tickets | docs/specs/ | planned |

## Stages

| Stage | Status | Evidence | Note |
| --- | --- | --- | --- |
| discover | done | this file | |
| problem | done | PRODUCT.md | audience confirmed with two charge nurses |
| requirements | active | PRODUCT.md | SBAR note and ward list agreed; spec not written |
| architecture | active | docs/adr/0001-postgres.md | hosting blocked on data residency |
| design-research | todo | | |
| design-system | todo | | |
| build | active | src/handover.ts | acuity ordering only |
| verify | todo | | |
| position | todo | | pilot is direct to one trust; revisit before wider launch |
| launch | n/a | | pilot only for now |

## Next action

The user types `/to-spec` to write the spec for the SBAR note and ward list from the agreed scope in PRODUCT.md (Matt Pocock skills, already installed as a plugin).

## Open questions

- [open] Data residency and DSPT requirements for patient data. Blocks: hosting choice and the architecture stage.
- [open] Which ward pilots first. Blocks: design research (ward tablets differ).

## Gate results

| Gate | Date | Result | Evidence |
| --- | --- | --- | --- |

## Resources in use

| Resource | Agent | Installed as | Last used |
| --- | --- | --- | --- |
| mattpocock | claude-code | plugin, user scope | 2026-11-22 |
| humanizer | claude-code, codex | npx skills, user scope | 2026-11-20 |

## Session notes

- 2026-11-24 (claude-code): Recorded ADR-0001 (Postgres). Hosting blocked on data residency.
- 2026-11-22 (claude-code): Ran /grill-with-docs; scope agreed and glossary started.
- 2026-11-20 (claude-code): Discovery. Profile set to critical because of patient data.
