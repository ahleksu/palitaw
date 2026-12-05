// Checks one commit message or PR title: a Conventional Commits first line and no agent attribution.
// Usage: node scripts/check-commit-msg.mjs <message-file>   (the commit-msg hook)
//        printf '%s\n' "$TITLE" | node scripts/check-commit-msg.mjs -   (CI)
// Exit 1 and print the reasons when the message fails.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const TYPES = ["feat", "fix", "docs", "test", "refactor", "perf", "build", "ci", "chore", "security", "revert", "style"];
const HEADER = new RegExp(`^(${TYPES.join("|")})(\\([a-z0-9][a-z0-9-]*\\))?!?: \\S`);
// Messages that Git writes itself.
const GIT_MADE = /^(Merge (branch|pull request|remote-tracking branch|tag) |Revert "|fixup! |squash! |amend! )/;
// The same pattern as the plain-agent-voice commit-msg hook.
const ATTRIBUTION =
  /^(co-authored-by|signed-off-by):.*(claude|anthropic|cursor|codex|openai|gemini|copilot|antigravity|noreply@anthropic)|generated (with|by) .*\b(claude|cursor|codex|gemini|copilot|antigravity|ai)\b|made with (cursor|claude|codex|gemini)|🤖/i;

export function checkMessage(text) {
  // Drop Git's comment lines and everything below the scissors line of `git commit -v`.
  const lines = text.split(/\r?\n/);
  const cut = lines.findIndex((l) => /^# -+ >8 -+$/.test(l));
  const body = (cut < 0 ? lines : lines.slice(0, cut)).filter((l) => !l.startsWith("#"));
  const header = body.find((l) => l.trim()) ?? "";
  const errors = [];
  if (!header) errors.push("The message is empty.");
  else if (!GIT_MADE.test(header) && !HEADER.test(header)) {
    errors.push(`The first line "${header}" is not a Conventional Commit. Use "<type>(<scope>)!: <description>" with a type from: ${TYPES.join(", ")}.`);
  }
  for (const line of body.filter((l) => ATTRIBUTION.test(l))) {
    errors.push(`Agent attribution is not allowed. Remove this line: ${line}`);
  }
  return errors;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = process.argv[2];
  if (!source) {
    console.error("Usage: node scripts/check-commit-msg.mjs <message-file | ->");
    process.exit(2);
  }
  const errors = checkMessage(readFileSync(source === "-" ? 0 : source, "utf8"));
  for (const e of errors) console.error(`commit-msg: ${e}`);
  process.exit(errors.length ? 1 : 0);
}
