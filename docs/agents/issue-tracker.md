# Issue tracker: GitHub

Specs and tickets for this repo live as GitHub Issues. Use the `gh` CLI for every operation. Matt Pocock's skills read this file. The rules below override a skill's default where they differ.

## Conventions

- Create an Issue: `gh issue create --title "..." --body-file <file> --label needs-triage`.
- Read an Issue: `gh issue view <number> --comments`.
- List Issues: `gh issue list --state open --json number,title,body,labels`.
- Comment: `gh issue comment <number> --body "..."`.
- Labels: `gh issue edit <number> --add-label "..."` and `--remove-label "..."`.

Infer the repo from `git remote -v`. `gh` does this inside a clone.

## When a skill says "publish to the issue tracker"

Create a GitHub Issue with the `needs-triage` label. Do not apply `ready-for-agent`, even when the skill says so. `/spec accept` applies it to a spec and its tickets after `check-spec.mjs` passes and the user accepts the spec. A standalone Issue gets it at filing time only when the user asked for the work in the session and said yes to the plan that names the Issue. Otherwise the user applies it. A ticket that needs a human decision gets `ready-for-human` instead.

## Spec Issues (`/to-spec`)

Keep the skill's template. Add these three sections after `## Solution`:

```markdown
## Acceptance criteria

- [ ] AC-001: Given <state>, when <action>, then <observable result>.
- [ ] AC-S01: <a criterion the PRD does not have, settled in the grilling>

## Out of scope

- <item>, because <reason>

## PRD trace

PRD: docs/AI-PRD.md sha256 <12 hex characters from its header comment>
Requirements: FR-<MOD>-001, FR-<MOD>-002
Grilling log: docs/spec/<slug>/grilling.md
```

- Reuse the PRD's `AC-NNN` ID when a criterion comes from `docs/AI-PRD.md`. Give a new criterion an `AC-SNN` ID.
- Every Must requirement in `docs/AI-PRD.md` appears in `Requirements:` or in `## Out of scope` with a reason.
- When there is no PRD, write `PRD: none`.

## Ticket Issues (`/to-tickets`)

Keep the skill's template. Each ticket also has:

- `## Parent` with `#<spec number>`.
- `## Acceptance criteria` with at least one `- [ ]` item that a verifier can check.
- A `Traces:` line under the criteria that names the spec criteria it delivers, for example `Traces: AC-001, AC-S01`.
- A `Seams:` line that copies the test seams the spec agreed for this ticket, for example `Seams: the order lookup API`. `/build` gives them to the developer, so `tdd` does not ask again.
- A `UI:` line, `UI: yes` or `UI: no`. A ticket with `UI: yes` changes a screen. `/build` starts it only after the user accepted the design and `check-design.mjs` reports `Accepted: yes`. A ticket with `UI: no` starts without waiting for design.
- For a UI ticket, a link to its mockup in `docs/design/mockups/` once `/brief-design` has made it.
- Blocking edges as GitHub issue dependencies. Add an edge with `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker database id>`. Get the database id with `gh api repos/<owner>/<repo>/issues/<n> --jq .id`. When dependencies are not available, write `Blocked by: #<n>, #<n>` under `## Blocked by`.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.

## Pull requests as a triage surface

PRs as a request surface: no.
