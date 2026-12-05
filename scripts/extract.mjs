/**
 * Extract the plain-text bills in data/sources and merge them into data/bills.json by bill_no.
 * Needs XAI_API_KEY and GROK_MODEL. The committed data/bills.json is the cache,
 * so the app runs when this script is not used.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { mergeBills } from "./merge-bills.mjs";

const key = process.env.XAI_API_KEY;
const model = process.env.GROK_MODEL || "grok-4-fast";
const dir = path.join(process.cwd(), "data", "sources");

if (!key) {
  console.error("Set XAI_API_KEY. The committed data/bills.json is already the cache.");
  process.exit(1);
}

const files = readdirSync(dir).filter((name) => name.endsWith(".txt"));
const schema = {
  bill_no: "HB 10362",
  chamber: "House|Senate",
  title: "",
  short_title: "",
  authors: [],
  status: "",
  source_url: "",
  plain_summary_fil: "2 sentences, grade-5 Filipino",
  J: { text_fil: "", text_en: "", sections: ["Sec. 3"] },
  A: {},
  S: {},
  P: {},
  E: { body_name: "" },
  R: { obligations_fil: "", citizen_rights_fil: "", sections: [] },
  not_stated: ["P"],
};

const bills = [];
for (const file of files) {
  const text = readFileSync(path.join(dir, file), "utf8").slice(0, 120000);
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Extract only what the bill text says. Quote section numbers. If a field is absent, set the text to \"Hindi binanggit sa panukala\" and list the field key in not_stated. Do not infer. Return JSON.",
        },
        {
          role: "user",
          content: `Schema example:\n${JSON.stringify(schema)}\n\nBill text:\n${text}`,
        },
      ],
    }),
  });
  if (!response.ok) {
    console.error(file, response.status, await response.text());
    process.exit(1);
  }
  const data = await response.json();
  bills.push(JSON.parse(data.choices[0].message.content));
  console.log("extracted", file);
}

const cachePath = path.join(process.cwd(), "data", "bills.json");
const merged = mergeBills(JSON.parse(readFileSync(cachePath, "utf8")), bills);
writeFileSync(cachePath, JSON.stringify(merged, null, 2) + "\n");
console.log("merged", bills.length, "into", merged.length, "bills");
