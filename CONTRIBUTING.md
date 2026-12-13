# Contributing

## Before You Start

1. Read `README.md`, `AGENTS.md`, and the project-context document relevant to the proposed change.
2. Search existing Issues and pull requests.
3. File an Issue using the matching template before beginning an ordinary change. Trivial changes (see Issue Workflow below) are exempt.
4. Use the private route in `SECURITY.md` for suspected vulnerabilities.

## Development Setup

```bash
git clone https://github.com/ahleksu/palitaw.git
cd palitaw
npm install
cp .env.example .env
git config core.hooksPath .githooks
npm run dev
```

The app runs on http://localhost:3000. Without keys in `.env`, chat answers from `data/bills.json` and speech uses the device voice. `git config core.hooksPath .githooks` turns on the commit-msg hook, which runs `scripts/check-commit-msg.mjs` on every commit.

## Issue Workflow

| Work | Issue template | Typical type |
| --- | --- | --- |
| Incorrect behavior | `bug_report.md` | `fix` |
| New capability | `feature_request.md` | `feat` |
| Documentation | `documentation.md` | `docs` |
| Chore, test, dependency, build, or CI | `maintenance.md` | `chore`, `test`, `build`, `ci` |
| Refactoring, performance, architecture, or breaking change | `technical_proposal.md` | `refactor`, `perf`, or a breaking type |

The Issue owns the problem, desired outcome, and acceptance criteria. Keep implementation details in the PR unless the Issue is an approved technical proposal.

Every template applies `needs-triage` and, where one fits, a type label (`bug`, `enhancement`, or `documentation`). A new Issue starts in `needs-triage`. You accept a standalone Issue (one with no spec parent) when you move it from `needs-triage` to `ready-for-agent`. A spec and its tickets go through `/spec accept`, which does the same move. `needs-info`, `ready-for-human`, and `wontfix` keep their meanings. See `docs/agents/triage-labels.md` for the full flow. Write each acceptance criterion as one `- [ ]` item, because `check-evidence.mjs` reads each item as one criterion (C1, C2, ...) for G3.

**Exception:** a trivial change, such as a typo fix, a broken link, or another correction with no behavioral or contract impact, can skip the Issue and go straight to a PR. If there's any real behavior, scope, or design to discuss, file an Issue first.

## Branches

Create a short-lived branch from `main` using:

```text
<type>/<issue-number>-<short-kebab-description>
```

Examples:

```text
feat/42-add-language-filtering
fix/61-preserve-saved-filters
docs/74-clarify-local-setup
```

## Commits and Pull-Request Titles

Use Conventional Commits:

```text
<type>[optional scope][optional !]: <imperative description>
```

Supported project types are `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `build`, `ci`, `chore`, `security`, `revert`, and `style`. `scripts/check-commit-msg.mjs` rejects any other first line, and it rejects agent attribution lines such as an agent `Co-authored-by` trailer. Use `!` and explain migration consequences for an incompatible public-contract change.

## Semantic Versioning

| Impact | Use when |
| --- | --- |
| Major | The change breaks an existing public contract |
| Minor | The change adds backward-compatible functionality |
| Patch | The change makes a backward-compatible correction |
| None | The change has no observable public-contract impact |

Every PR declares its release impact. Ordinary PRs do not change the version in `package.json`. This project does not use Changesets. User-visible changes update `CHANGELOG.md` under `Unreleased`. Internal changes explain in the PR why no entry is required.

## Making a Change

- Keep the implementation focused on the linked Issue.
- Preserve the boundaries in `docs/ARCHITECTURE_ESSENTIALS.md`.
- Update the complete architecture when an accepted decision changes.
- Cover success, validation, permission, failure, recovery, and regression paths that apply.
- Synchronize requirements, security, tests, examples, configuration, and changelog content affected by the change.

## Validation

```bash
npm run check
npm run build
node --test scripts/check-commit-msg.test.mjs
node --test scripts/merge-bills.test.mjs
node --test scripts/check-bundle-keys.test.mjs
```

The repo has no unit or end-to-end test runner yet. For a change to voice, chat, or languages, also run the app and describe what you tried in the PR `Verification` section. CI runs the commit check on every commit and on the PR title.

Report the exact command and result. Do not describe a declared command as executed evidence.

## Pull Requests

- Target `main`.
- Use a Conventional Commit-formatted title.
- Include `Closes #<issue-number>` for every linked Issue.
- Explain the problem, delivered scope, verification, release impact, changelog decision, documentation impact, risks, and rollback when applicable.
- Resolve review feedback and preserve unrelated changes.

Merging a linked PR into `main` closes its Issue when repository auto-close is enabled. That setting is not verified yet.

## Changelog and Release Discipline

- Record concise user-facing outcomes, not raw commit messages.
- End every ordinary public entry with its originating Issue reference, such as `(#42)`.
- Use `Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, or `Security` under `Unreleased`.
- Remove empty categories from a completed release entry.
- Treat released sections as immutable; correct mistakes in a later release.
- Keep undisclosed vulnerability details out of the changelog.
- A security entry can omit its private advisory reference until coordinated disclosure is safe.

## Security

Follow `SECURITY.md`. Ordinary Issues are public and are not an approved vulnerability-reporting channel.

## Code of Conduct

This project has no code of conduct yet. Be respectful in Issues and pull requests. The maintainer will add a code of conduct when other people start to contribute.
