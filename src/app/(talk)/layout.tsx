import { TalkShell } from "@/components/TalkShell";
import { billSlug, loadBills } from "@/lib/bills";

export default function TalkLayout({ children }: { children: React.ReactNode }) {
  // Only what the chat needs to turn "HB 9304" in an answer into a link.
  const bills = loadBills().map((bill) => ({ bill_no: bill.bill_no, slug: billSlug(bill.bill_no), short_title: bill.short_title }));
  return <TalkShell bills={bills}>{children}</TalkShell>;
}
