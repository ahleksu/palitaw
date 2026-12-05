# Architecture Decision Records

An ADR records one decision that is hard to undo, with the options that were rejected. Write one before you build when a choice is a one-way door: a data store, a public contract, a table grain, a model or prompt strategy, a deployment target.

Name each file `NNNN-short-title.md`, numbered from `0001`. Do not edit an accepted ADR. Supersede it with a new one.

## Template

```markdown
# NNNN. <Decision title>

Status: Proposed | Accepted | Superseded by NNNN
Date: YYYY-MM-DD

## Context
<The forces and constraints. Link the Issue and the spec.>

## Options
| Option | For | Against |
| --- | --- | --- |

## Decision
<The option chosen, in one paragraph.>

## Consequences
<What gets easier, what gets harder, and what to watch.>
```
