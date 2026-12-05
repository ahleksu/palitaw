// JSON imports, not disk reads: Cloudflare Workers have no file system.
import billsJson from "../../data/bills.json";
import cebJson from "../../data/translations/ceb.json";
import type { Bill, CardText, Lang } from "./types";

export function loadBills(): Bill[] {
  return billsJson as unknown as Bill[];
}

export function billSlug(billNo: string): string {
  return billNo.toLowerCase().replace(/\s+/g, "-");
}

export function billBySlug(slug: string): Bill | undefined {
  return loadBills().find((bill) => billSlug(bill.bill_no) === slug);
}

export function billByNo(billNo: string): Bill | undefined {
  const want = billNo.replace(/\s+/g, " ").trim().toUpperCase();
  return loadBills().find((bill) => bill.bill_no.toUpperCase() === want);
}

export function cardFromBill(bill: Bill, lang: Lang): CardText | null {
  if (lang === "fil") {
    return {
      summary: bill.plain_summary_fil,
      J: bill.J.text_fil,
      A: bill.A.text_fil,
      S: bill.S.text_fil,
      P: bill.P.text_fil,
      E: bill.E.text_fil,
      obligations: bill.R.obligations_fil,
      rights: bill.R.citizen_rights_fil,
      machine: false,
    };
  }
  if (lang === "en") {
    return {
      summary: `${bill.short_title}. ${bill.A.text_en}`,
      J: bill.J.text_en,
      A: bill.A.text_en,
      S: bill.S.text_en,
      P: bill.P.text_en,
      E: bill.E.text_en,
      obligations: bill.R.obligations_en,
      rights: bill.R.citizen_rights_en,
      machine: true,
    };
  }
  return null;
}

export function loadCebCache(): Record<string, Omit<CardText, "machine">> {
  return cebJson as unknown as Record<string, Omit<CardText, "machine">>;
}
