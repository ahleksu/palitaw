import { readFileSync } from "node:fs";

const bills = JSON.parse(readFileSync(new URL("../data/bills.json", import.meta.url), "utf8"));
const keys = ["J", "A", "S", "P", "E"];
if (bills.length < 6) {
  console.error("Need at least 6 bills");
  process.exit(1);
}
for (const bill of bills) {
  for (const key of keys) {
    const field = bill[key];
    if (!field?.text_fil || !field?.sections?.length) {
      console.error(bill.bill_no, key, "missing");
      process.exit(1);
    }
  }
  if (!bill.R?.obligations_fil || !bill.R?.citizen_rights_fil) {
    console.error(bill.bill_no, "R missing");
    process.exit(1);
  }
  if (!bill.E.body_name) {
    console.error(bill.bill_no, "no enforcer");
    process.exit(1);
  }
}
const bodies = new Set(bills.map((bill) => bill.E.body_name));
console.log(`ok ${bills.length} bills, ${bodies.size} enforcers`);
