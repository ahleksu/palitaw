import { test } from "node:test";
import assert from "node:assert/strict";
import { mergeBills } from "./merge-bills.mjs";

const cached = [
  { bill_no: "HB 1", status_step: "komite", date_filed: "2025-07-01", J: { text_fil: "luma", text_en: "old", sections: ["Sec. 1"] } },
  { bill_no: "HB 2", status_step: "isinampa", J: { text_fil: "iba", sections: ["Sec. 2"] } },
];

test("new values win and hand-added fields stay", () => {
  const [one] = mergeBills(cached, [{ bill_no: "HB 1", J: { text_fil: "bago", sections: ["Sec. 3"] } }]);
  assert.equal(one.status_step, "komite");
  assert.equal(one.date_filed, "2025-07-01");
  assert.deepEqual(one.J, { text_fil: "bago", text_en: "old", sections: ["Sec. 3"] });
});

test("bills with no new extraction stay as they are", () => {
  const merged = mergeBills(cached, [{ bill_no: "HB 1", J: { text_fil: "bago" } }]);
  assert.deepEqual(merged[1], cached[1]);
});

test("a new bill goes at the end", () => {
  const merged = mergeBills(cached, [{ bill_no: "SB 9", J: { text_fil: "x" } }]);
  assert.deepEqual(merged.map((bill) => bill.bill_no), ["HB 1", "HB 2", "SB 9"]);
});

test("the cached list is not changed", () => {
  const before = structuredClone(cached);
  mergeBills(cached, [{ bill_no: "HB 1", J: { text_fil: "bago" } }]);
  assert.deepEqual(cached, before);
});
