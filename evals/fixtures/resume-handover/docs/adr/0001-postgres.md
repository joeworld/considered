# ADR-0001: Use PostgreSQL as the primary store

Status: [confirmed 2026-11-24]

## Context

Handover notes are relational (ward, patient, shift, note) and need history.

## Decision

PostgreSQL, accessed with `pg` and SQL migrations.

## Alternatives considered

- SQLite: simpler, but the hosted pilot will run several ward tablets against one server.

## Consequences

Needs a managed Postgres for the pilot. Revisit if a self-hosted single-ward edition appears.
