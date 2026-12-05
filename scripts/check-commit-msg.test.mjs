// Run with: node --test scripts/check-commit-msg.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { checkMessage } from "./check-commit-msg.mjs";

test("accepts Conventional Commit headers", () => {
  for (const ok of [
    "feat: add Palitaw voice explainer for the Philippine AI bills",
    "fix(tts): send only the text to Gemini",
    "refactor(api)!: rename the chat response field",
    "docs: update README\n\nLonger body text.",
    "security: cap the chat input size",
    "Merge pull request #4 from ahleksu/fix/3-scroll",
    'Revert "feat: add compare page"',
    "# Please enter the commit message\nchore: bump wrangler",
  ]) assert.deepEqual(checkMessage(ok), [], ok);
});

test("rejects headers that are not Conventional Commits", () => {
  for (const bad of [
    "Add Palitaw: Philippine AI bills explained by voice in 7 languages",
    "Update README for the Gemini voice",
    "feature: add a page",
    "feat:missing space",
    "feat(API): uppercase scope",
    "",
    "# only a comment",
  ]) assert.equal(checkMessage(bad).length, 1, JSON.stringify(bad));
});

test("rejects agent attribution lines", () => {
  const errors = checkMessage("feat: add a page\n\nCo-authored-by: Claude <noreply@anthropic.com>");
  assert.equal(errors.length, 1);
  assert.match(errors[0], /attribution/);
  assert.equal(checkMessage("docs: notes\n\n🤖 Generated with Claude Code").length, 1);
  assert.deepEqual(checkMessage("docs: notes\n\nCo-authored-by: Ana Cruz <ana@example.com>"), []);
});

test("ignores the diff below the scissors line", () => {
  const text = "fix: keep the scroll inside main\n# ------------------------ >8 ------------------------\nCo-authored-by: Claude";
  assert.deepEqual(checkMessage(text), []);
});
