import type { Bill } from "./types";
import { billByNo, loadBills } from "./bills";

function blob(bill: Bill): string {
  return [
    bill.bill_no,
    bill.title,
    bill.short_title,
    bill.authors.join(" "),
    bill.plain_summary_fil,
    bill.J.text_fil,
    bill.J.text_en,
    bill.A.text_fil,
    bill.A.text_en,
    bill.S.text_fil,
    bill.S.text_en,
    bill.P.text_fil,
    bill.P.text_en,
    bill.E.text_fil,
    bill.E.text_en,
    bill.E.body_name ?? "",
    bill.R.obligations_fil,
    bill.R.obligations_en,
    bill.R.citizen_rights_fil,
    bill.R.citizen_rights_en,
  ]
    .join("\n")
    .toLowerCase();
}

export function searchBills(query: string) {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9áéíóúñ]+/i)
    .filter((term) => term.length > 2);
  const scored = loadBills()
    .map((bill) => {
      const hay = blob(bill);
      let score = 0;
      for (const term of terms) {
        if (hay.includes(term)) score += 1;
      }
      if (/\b(deepfake|deep fake|pekeng)\b/.test(query.toLowerCase())) {
        if (hay.includes("deepfake")) score += 3;
      }
      if (/\b(parusa|penalty|fine|kulong|multa|silot|dusa)\b/.test(query.toLowerCase())) {
        if (hay.includes("kulong") || hay.includes("multa") || hay.includes("fine")) score += 2;
      }
      return { bill, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return scored.map(({ bill }) => ({
    bill_no: bill.bill_no,
    short_title: bill.short_title,
    authors: bill.authors,
    status_step: bill.status_step,
    summary_fil: bill.plain_summary_fil,
    P: { text_fil: bill.P.text_fil, sections: bill.P.sections },
    S: { text_fil: bill.S.text_fil, sections: bill.S.sections },
    E: { text_fil: bill.E.text_fil, body_name: bill.E.body_name, sections: bill.E.sections },
  }));
}

export function getBill(billNo: string) {
  const bill = billByNo(billNo);
  if (!bill) {
    return { error: "Hindi binanggit sa panukala", bill_no: billNo };
  }
  return bill;
}

export function compareField(field: string) {
  const key = field.toUpperCase();
  return loadBills().map((bill) => {
    if (key === "R") {
      return {
        bill_no: bill.bill_no,
        short_title: bill.short_title,
        obligations_fil: bill.R.obligations_fil,
        citizen_rights_fil: bill.R.citizen_rights_fil,
        sections: bill.R.sections,
      };
    }
    const block = bill[key as "J" | "A" | "S" | "P" | "E"];
    if (!block || typeof block === "string") {
      return { bill_no: bill.bill_no, error: "Hindi binanggit sa panukala" };
    }
    return {
      bill_no: bill.bill_no,
      short_title: bill.short_title,
      text_fil: block.text_fil,
      sections: block.sections,
      body_name: "body_name" in block ? block.body_name : undefined,
    };
  });
}

export function runTool(name: string, args: Record<string, unknown>) {
  if (name === "search_bills") {
    return searchBills(String(args.query ?? ""));
  }
  if (name === "get_bill") {
    return getBill(String(args.bill_no ?? ""));
  }
  if (name === "compare") {
    return compareField(String(args.field ?? "E"));
  }
  return { error: "Unknown tool" };
}

export function localAnswer(question: string): string {
  const q = question.toLowerCase();
  const compareAsk = /ikumpara|compare|magpapatupad|regulator|enforcement/.test(q);
  if (compareAsk) {
    const rows = compareField("E");
    const lines = rows.map((row) => {
      if (!("text_fil" in row) || !row.text_fil) return `${row.bill_no}: Hindi binanggit sa panukala.`;
      const body = "body_name" in row && row.body_name ? row.body_name : "";
      const sections = "sections" in row ? row.sections.join(", ") : "";
      return `${row.bill_no} (${sections}): ${body}. ${row.text_fil}`;
    });
    return `${lines.join(" ")} Iba-iba ang iminungkahing magpapatupad. Panukala pa lang ang mga ito. Hindi pa batas. Hindi ito legal advice.`;
  }

  const hits = searchBills(question);
  if (hits.length === 0) {
    return "Hindi ko alam / Hindi binanggit sa panukala. Panukala pa lang ang mga ito. Hindi pa batas. Hindi ito legal advice.";
  }

  const wantsPenalty = /parusa|penalty|fine|kulong|multa|silot|dusa|prison/.test(q);
  const wantsScope = /sakop|scope|deepfake|high-risk|klas/.test(q);
  const wantsPlace = /kanino|saan|jurisdiction|sasaklaw|cover/.test(q);
  const parts = hits.slice(0, 3).map((hit) => {
    const full = getBill(hit.bill_no);
    if (!full || !("P" in full)) return `Ayon sa ${hit.bill_no}: ${hit.summary_fil}`;
    if (wantsPenalty) {
      const focused = full.P.text_fil
        .split(/(?<=\.)\s+/)
        .filter((sentence) => (q.includes("deepfake") ? sentence.toLowerCase().includes("deepfake") : true));
      const penalty = focused.length ? focused.join(" ") : full.P.text_fil;
      return `Ayon sa ${hit.bill_no}, ${full.P.sections.join(", ")}: ${penalty}`;
    }
    if (wantsScope && !wantsPenalty) {
      return `Ayon sa ${hit.bill_no}, ${full.S.sections.join(", ")}: ${full.S.text_fil}`;
    }
    if (wantsPlace) {
      return `Ayon sa ${hit.bill_no}, ${full.J.sections.join(", ")}: ${full.J.text_fil}`;
    }
    return `Ayon sa ${hit.bill_no}: ${hit.summary_fil}`;
  });
  return `${parts.join(" ")} Panukala pa lang ang mga ito. Hindi pa batas. Hindi ito legal advice.`;
}
