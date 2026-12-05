## Related Issue

Closes #

## Problem and Rationale

<!-- Summarize the approved problem and why this change is needed. -->

## Delivered Scope

<!-- Describe what changed and what remains out of scope. -->

## Verification

### Success Paths

<!-- List observed success outcomes and evidence. -->

### Failure and Regression Paths

<!-- List validation, permission, failure, recovery, and regression outcomes. -->

## Test Evidence

| Command | Result |
| --- | --- |
| `command` | Pass, fail, or unavailable with a concise reason |

## Release Impact

- [ ] Major
- [ ] Minor
- [ ] Patch
- [ ] None

### Public Contract Impact

<!-- Explain API, CLI, configuration, data-format, or behavioral compatibility impact. -->

### Changelog

<!-- This project has no Changesets. CHANGELOG.md owns the Unreleased entries. -->

- [ ] Updated `CHANGELOG.md` under `Unreleased`.
- [ ] No changelog update is required; the rationale is included below.

#### Proposed Changelog Entry or No-Entry Rationale

<!-- Provide the exact concise user-facing entry ending with the public Issue reference, such as `(#42)`, or explain why no entry is required. A security entry can omit a private advisory reference until disclosure is safe. -->

### Breaking Change and Migration

<!-- Required for incompatible changes: affected users, migration steps, compatibility period, and rollback. -->

## Documentation and System Impact

- [ ] Product requirements
- [ ] Architecture or architecture essentials
- [ ] APIs or data models
- [ ] Dependencies or infrastructure
- [ ] Environment variables
- [ ] Security or privacy
- [ ] Test cases
- [ ] README or contributor guidance
- [ ] No documentation or system-contract impact

<!-- Explain every selected impact and synchronized document. -->

## Shortcuts and Follow-ups

<!-- List each `shortcut: <the limit>, <when to upgrade>` comment this PR adds, with its file, and anything noticed but not touched. Write `None` when there are none. `/retro` collects these into the debt list. -->

## Merge Danger

<!-- Door: two-way when a revert undoes the change, one-way when it does not (a data migration, a deleted resource, a sent message, a published package). A one-way door merges only after a human says yes. -->

Door: two-way
Rollback: Revert the merge commit.
Blast radius: <what else this change can break, or none beyond the diff>

## Risks and Rollback

<!-- Describe material risks and the safe rollback path, or explain why neither applies. -->

## Author Checklist

- [ ] The PR title follows Conventional Commits.
- [ ] The change is scoped to the linked Issue.
- [ ] Relevant checks were executed or reported unavailable.
- [ ] Success, failure, and regression paths were verified proportionally.
- [ ] Affected documentation and changelog content are synchronized.
- [ ] No secrets, credentials, personal data, or unsafe vulnerability details are included.
