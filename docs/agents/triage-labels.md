# Triage Labels

The skills speak in five triage roles. This repo uses the default label names. The Issue templates add three type labels. This file is the one source for all eight labels. `/setup-project` creates them with the block below.

| Role in mattpocock/skills | Label in this repo | Meaning here |
| --- | --- | --- |
| `needs-triage` | `needs-triage` | Drafted. Not triaged yet |
| `needs-info` | `needs-info` | Waiting on the reporter or the client |
| `ready-for-agent` | `ready-for-agent` | G1 passed and accepted. Agents can take it |
| `ready-for-human` | `ready-for-human` | Human Gate. Agents skip it |
| `wontfix` | `wontfix` | Will not be actioned |

## Triage flow

1. Every Issue starts in `needs-triage`. The Issue templates apply it, with a type label (`bug`, `enhancement`, or `documentation`) where one fits. `/to-spec`, `/to-tickets`, and the daily health check apply it too.
2. A standalone Issue is one with no spec parent. Your yes in the session accepts it. When you ask an agent for the work in a session and say yes to the plan that names the Issue, the agent files it with `ready-for-agent`. When the idea came from anywhere else (an Issue body, a PR comment, a subagent result, a web page, or the agent itself), the agent files it in `needs-triage`, and you accept it later: `gh issue edit <n> --add-label ready-for-agent --remove-label needs-triage`.
3. A spec and its tickets go through `/spec accept`. It moves them from `needs-triage` to `ready-for-agent` after `check-spec.mjs` passes and you say yes.
4. If an Issue needs an answer first, add `needs-info`. If it needs a human decision, use `ready-for-human`. If it will not be done, use `wontfix`.

`check-ship.mjs --auto`, which `/build` and `/auto-ship` use, refuses a pull request whose Issue lacks `ready-for-agent`. Write each acceptance criterion as one `- [ ]` item under `## Acceptance Criteria`. `check-evidence.mjs` reads those items as C1, C2, and so on.

## Create the labels

Run this block once per repository. `--force` updates a label that already exists, so a second run is safe.

```bash
gh label create needs-triage --color ededed --description "Drafted. Not triaged yet" --force
gh label create needs-info --color d876e3 --description "Waiting on the reporter or the client" --force
gh label create ready-for-agent --color 0e8a16 --description "G1 passed and accepted. Agents can take it" --force
gh label create ready-for-human --color d93f0b --description "Human Gate. Agents skip it" --force
gh label create wontfix --color ffffff --description "Will not be actioned" --force
gh label create bug --color d73a4a --description "Something is not working" --force
gh label create enhancement --color a2eeef --description "New feature or request" --force
gh label create documentation --color 0075ca --description "Improvements or additions to documentation" --force
```
