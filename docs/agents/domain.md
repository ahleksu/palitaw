# Domain Docs

How the engineering skills read and write this repo's domain documentation. Matt Pocock's skills read this file. It replaces the default that `/setup-matt-pocock-skills` writes.

## Before exploring, read these

- `docs/AI-PRD.md`: the requirements (`FR-*`) and acceptance criteria (`AC-*`) that the client endorsed. It is generated. Never edit it.
- `GLOSSARY.md` at the repo root: the domain terms. This repo has no `CONTEXT.md`.
- `docs/adr/`: read the ADRs that touch the area you work in.

If a file does not exist, proceed without it. Do not create `docs/AI-PRD.md`. It belongs to `/prd`.

## Where the domain-modeling skill writes

- A resolved term goes into `GLOSSARY.md`, in its existing table. Do not create `CONTEXT.md` or `CONTEXT-MAP.md`.
- An ADR goes into `docs/adr/NNNN-<slug>.md`, numbered after the highest existing ADR. Use the format of `docs/adr/0001-*.md` when it exists.
- Offer an ADR only when the choice is hard to reverse, surprising without context, and the result of a real trade-off.

## Use the glossary's vocabulary

When your output names a domain concept, in an Issue title, a ticket, a test name, or a hypothesis, use the term as `GLOSSARY.md` defines it. If the concept is not in the glossary, either you are inventing language (reconsider) or there is a real gap (add it through `domain-modeling`).

## Flag ADR and PRD conflicts

If your output contradicts an ADR or `docs/AI-PRD.md`, say so before you continue:

> _Contradicts ADR-0003 (Postgres for orders), but worth reopening because ..._
