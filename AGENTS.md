# Project Instructions

## Project Intent

**Project:** Palitaw

Palitaw explains the Philippine AI bills of the 20th Congress in plain language, by voice or text, in 7 languages: Filipino (`fil`), English (`en`), Cebuano (`ceb`), Ilocano (`ilo`), Hiligaynon (`hil`), Waray (`war`), and Bikol (`bik`). It is in active development and live at [palitaw.ahleksu.dev](https://palitaw.ahleksu.dev). It started at the Grok Build Manila Hack Sprint and stays open to the public.

The users are Filipinos who want to know what the bills say, students, journalists, and civic groups who need the bill number and section, and developers and companies who want to know what the bills would require of them. The app does not give legal advice and does not say whether a bill is good or bad.

## Sources of Truth

| Concern | Authority |
| --- | --- |
| Product behavior, scope, and acceptance | `docs/AI-PRD.md` (generated from `docs/PRD.md`, never edited by hand). This repo has no PRD yet. Until `/prd` runs, the scope in `docs/ARCHITECTURE_ESSENTIALS.md` holds |
| Complete technical design | `docs/ARCHITECTURE.md` |
| Critical technical context | `docs/ARCHITECTURE_ESSENTIALS.md` |
| Application threats and controls | `docs/SECURITY.md` |
| Test strategy | The `## Testing` section below |
| Acceptance criteria and evidence for a change | The linked Issue and its PR `Verification` section |
| Human contribution workflow | `CONTRIBUTING.md` |
| Vulnerability reporting | root `SECURITY.md` |
| User-facing release history | `CHANGELOG.md` |
| Domain terms | `GLOSSARY.md` |
| Hard-to-undo decisions | `docs/adr/` |
| Setup decisions | `docs/setup/` (local, written by `/setup-project`) |
| Grilling logs for each spec | `docs/spec/<slug>/` (local) |
| Spec and tickets | GitHub Issues, checked by `/spec` |
| Visual design | `DESIGN.md` and `docs/design/`, written by `/brief-design` |

Executable code, schemas, migrations, manifests, configuration, CI, and tests prove current behavior. Accepted documents define target intent. Surface disagreements before changing affected definitions.

## Context Routing

- Read `docs/AI-PRD.md` and the linked Issue's acceptance criteria before changing product behavior, scope, or acceptance outcomes. Do not build a requirement that `docs/AI-PRD.md` marks as blocked.
- Read `docs/ARCHITECTURE_ESSENTIALS.md` before changing code, APIs, data models, dependencies, infrastructure, deployment, or security-sensitive behavior.
- Read the complete `docs/ARCHITECTURE.md` when a task changes or challenges an architectural decision or hard boundary.
- Read root `SECURITY.md` and `docs/SECURITY.md` before changing trust boundaries, secrets, privacy, the spending cap, or abuse controls.
- Read `CONTRIBUTING.md` and the matching `.github/ISSUE_TEMPLATE/` file before planning ordinary repository work.
- Read `.github/PULL_REQUEST_TEMPLATE.md` before preparing delivery evidence.
- Read `CHANGELOG.md` for every user-visible change.

If an ignored local context document is absent, do not invent it. For architecture-sensitive work, ask the user to run `/setup-project` or provide the missing decision.

## Hats

This repository uses these role overlays: Software Engineer.

| Hat | Load these skills | Verify target |
| --- | --- | --- |
| Software Engineer | `tdd`, and `principles` with its files `principle-type-system-discipline` and `principle-boundary-discipline` | The web app, through its `verify-palitaw` skill once it exists |

Before a non-trivial task, load the `principles` index and apply the principle that matches the step. Before any loop of agent work, apply `principle-bound-every-loop`. Prove changes with the running web app (`npm run dev` on `http://localhost:3000`, and https://palitaw.ahleksu.dev after a deploy) before you report them done.

## Agent skills

### Issue tracker

GitHub Issues, published with `needs-triage`. Specs need acceptance criteria and a PRD trace. Tickets need criteria, a `Traces:` line, and blocking links. See `docs/agents/issue-tracker.md`.

### Triage labels

The default names. `/spec accept` sets `ready-for-agent` on a spec and its tickets. An agent sets it on a standalone Issue only when the user asked for the work in the session and said yes to the plan that names the Issue. Otherwise the user sets it. `ready-for-human` marks a Human Gate. See `docs/agents/triage-labels.md`.

### Domain docs

Single context. Terms go to `GLOSSARY.md`, not `CONTEXT.md`. Decisions go to `docs/adr/`. See `docs/agents/domain.md`.

### Grilling log

When you run `grilling`, `grill-with-docs`, or `grill-me`, save the session as you go:

1. Pick a short kebab-case slug for the feature before the first round. Use `prd` for a whole-PRD spec.
2. Before the first round, write the topic, the date, and the input documents to `docs/spec/<slug>/grilling.md`.
3. After the user answers a round, append that round: each question, your recommended answer, and the user's answer.
4. When the frontier is empty, append a `## Settled` list with one line per decision.

`/to-spec` cites this file in the spec's `PRD trace` section. The folder is ignored by Git.

## Repository Structure

| Path | Holds |
| --- | --- |
| `src/app/` | Next.js App Router pages: the landing page, and `(talk)/ask`, `(talk)/bills/[slug]`, `(talk)/compare` |
| `src/app/api/` | Server routes: `chat`, `transcribe`, `tts`, `translate`, `tools`, `demo-video` |
| `src/components/` | Client components. `Language.tsx` holds speech playback and the device-voice fallback. `talk-copy.ts` holds the UI text in 7 languages |
| `src/lib/` | `bills.ts` (cache access), `tools.ts` (bill search, compare, cache-mode answers), `prompt.ts`, `budget.ts` (spending cap), `voice.ts` (recording) |
| `data/` | `bills.json` (the bill cache) and `translations/ceb.json` |
| `scripts/` | `check-bills.mjs`, `extract.mjs` with `merge-bills.mjs`, the deploy key check, and the commit check |
| `docs/` | Architecture diagram, brand files, submission material, voice samples |
| `wrangler.jsonc` | Worker configuration: D1 binding, placement, custom domain, vars |

## Setup and Commands

| Command | Purpose | Status |
| --- | --- | --- |
| `npm install` | Install dependencies | Declared |
| `npm run dev` | Next.js dev server on port 3000 | Declared |
| `npm run check` | Check `data/bills.json` | Declared |
| `npm run build` | Next.js production build, with the type check | Declared |
| `npm run preview` | Build for Workers and run it locally with Wrangler | Declared |
| `npm run deploy` | Build for Workers and deploy to Cloudflare | Declared. Deploys only on an explicit request |
| `node --test scripts/check-commit-msg.test.mjs` | Test the commit check | Ran in Setup: 4 pass |
| `node --test scripts/merge-bills.test.mjs` | Test how `scripts/extract.mjs` merges bills into the cache | Ran: 4 pass |
| `node --test scripts/check-bundle-keys.test.mjs` | Test the check that `npm run deploy` runs to stop a build that holds an API key | Ran: 3 pass |
| `git config core.hooksPath .githooks` | Turn on the local commit-msg hook, once per clone | Declared |

Treat a configured command as declared until it is actually executed. Report the exact command and result.

## Architecture Boundaries

1. Pages and components in `src/app` and `src/components` run in the browser. They never hold an API key and never call Grok or Gemini directly.
2. Only the routes in `src/app/api/*` call Grok, Gemini, or D1. The keys come from Worker secrets.
3. Every paid call checks `canSpend()` first and records its cost with a `spend*` function from `src/lib/budget.ts`.
4. `data/bills.json` and `data/translations/` are read-only when the app runs. Only `scripts/extract.mjs` rebuilds them.
5. Every answer about a bill cites the bill number and section from the cache. The app does not give legal advice and does not say whether a bill is good or bad.
6. Each step that uses an outside service keeps its fallback: the cache for chat, the Grok voice and then the device voice for speech. The Worker stays in `gcp:asia-southeast1`, because Gemini refuses some Cloudflare locations.
7. Every piece of user-facing text goes in a copy table: `COPY` in `src/components/Language.tsx`, `src/components/talk-copy.ts`, or `src/components/landing/landing-copy.ts`. Each table is a `Record<Lang, ...>`, so the build fails until all 7 languages have the text. Do not hardcode text in a page or component.

## Development Workflow

1. Every ordinary change begins with a GitHub Issue.
2. Select the matching workflow:
   - Incorrect behavior: `.github/ISSUE_TEMPLATE/bug_report.md`
   - New product capability: `.github/ISSUE_TEMPLATE/feature_request.md`
   - Documentation: `.github/ISSUE_TEMPLATE/documentation.md`
   - Chore, test, dependency, build, or CI: `.github/ISSUE_TEMPLATE/maintenance.md`
   - Refactoring, performance, architecture, or breaking change: `.github/ISSUE_TEMPLATE/technical_proposal.md`
   - Suspected vulnerability: the private route in root `SECURITY.md`, never a public Issue
3. Create a branch from `main` using `<type>/<issue-number>-<short-kebab-description>`.
4. Use Conventional Commits and a matching Conventional Commit-formatted PR title. The types are `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore`, `security`, `revert`, and `style`. `scripts/check-commit-msg.mjs` enforces this in the local hook and in `.github/workflows/commits.yml`.
5. Never add agent attribution to a commit, PR, or Issue: no `Co-authored-by` for an agent, no `Generated with` line, no robot emoji. The same check rejects them.
6. Preserve the documented architecture and security boundaries.
7. Verify applicable success, validation, failure, recovery, security, and regression paths.
8. Synchronize affected architecture, security, configuration, examples, and changelog content.
9. Open a focused PR targeting `main` and include `Closes #<issue-number>`.

The Issue owns the problem and accepted outcome. The PR owns delivered scope and evidence. `CHANGELOG.md` owns the concise consequence for users.

## Versioning Discipline

- Follow Semantic Versioning for every releasable project artifact.
- Classify each PR as `major`, `minor`, `patch`, or `none` using public-contract impact, not commit type alone.
- Mark incompatible changes with `!` in the Conventional Commit header and document migration and rollback consequences.
- This project does not use Changesets. Update `CHANGELOG.md` under `Unreleased` for user-visible changes. End each ordinary public entry with its Issue reference, such as `(#42)`. A security entry can omit a private advisory reference until disclosure is safe. Explain `none` when no entry is needed.
- Keep internal refactoring, tests, chores, and documentation at `none` unless they alter observable public behavior.
- Preserve the repository's canonical version source, the `version` field in `package.json`.
- Change versions only in an explicitly requested release task.
- Treat released changelog entries and release tags as immutable.
- Obtain explicit approval before creating tags, GitHub Releases, or running `npm run deploy`.

## Testing

- The repo has no unit or end-to-end test runner yet. The gates for every PR are `npm run check` (the bill cache) and `npm run build` (the build and the type check).
- `node --test scripts/check-commit-msg.test.mjs` tests the commit check. CI runs it in `commits.yml`.
- `node --test scripts/merge-bills.test.mjs` tests how `scripts/extract.mjs` merges bills into the cache. CI does not run it, so run it after a change to either script.
- A change to the voice, chat, or language flow needs a manual run in the browser: ask one question by voice and one by text, in Filipino and in one regional language, and confirm that the answer cites a bill and section and is read aloud.
- A change to a paid route must also show the fallback: with the cap reached or the key missing, chat answers from the cache and speech uses the device voice.
- Add a test runner through a `maintenance.md` Issue before adding logic that cannot be checked by hand.

Generated test cases default to `Pending`. Record `Pass`, `Fail`, or `Conditional Pass` only with execution evidence. A failure or conditional pass requires a useful note.

## Security

- `XAI_API_KEY` and `GEMINI_API_KEY` live only in Worker secrets and in the ignored `.env` and `.dev.vars` files. Never log them, print them, or send them to the browser.
- Do not store voice clips, typed questions, or any personal data. The only stored value is the spend total in D1.
- Every new paid call goes through `canSpend()` and a `spend*` function. Do not remove the fail-closed behavior.
- The open risks are listed in `docs/SECURITY.md`. Do not widen them.

Keep secrets out of code, documentation, logs, test fixtures, screenshots, Issues, and pull requests. Route suspected vulnerabilities privately.

## Documentation Reconciliation

When sources conflict:

1. Identify every conflicting file or executable source.
2. Separate current behavior from accepted target intent.
3. Explain compatibility, data, security, test, and migration impact.
4. Recommend one canonical definition.
5. Obtain a decision before editing affected content.
6. Update authoritative and derived documents together.

## Definition of Done

- The linked Issue's acceptance criteria are satisfied.
- Relevant validation was executed or explicitly reported as unavailable.
- Success, failure, and regression paths are covered proportionally.
- Architecture, security, environment examples, and changelog are synchronized when affected.
- No secret, unresolved project marker, unsupported command, or contradictory identifier was introduced.
- The PR contains the linked Issue, SemVer impact, changelog decision, exact verification evidence, risks, and rollback when applicable.
