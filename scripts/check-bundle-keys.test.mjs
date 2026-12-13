import { test } from "node:test";
import assert from "node:assert/strict";
import { hasKey } from "./check-bundle-keys.mjs";

test("finds an xAI key", () => {
  assert.ok(hasKey(`export const production = {"XAI_API_KEY":"xai-${"a".repeat(40)}"};`));
});

test("finds a Gemini key", () => {
  assert.ok(hasKey(`{"GEMINI_API_KEY":"AIza${"B".repeat(35)}"}`));
});

test("passes a build with no keys", () => {
  assert.ok(!hasKey("export const production = {};\nexport const development = {};"));
});
