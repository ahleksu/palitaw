import { Gallery, type GalleryBill } from "@/components/Gallery";
import { billSlug, loadBills } from "@/lib/bills";

export default function AskPage() {
  const bills: GalleryBill[] = loadBills().map((bill) => ({
    slug: billSlug(bill.bill_no),
    bill_no: bill.bill_no,
    chamber: bill.chamber,
    short_title: bill.short_title,
    authors: bill.authors,
    status_step: bill.status_step,
    summary_fil: bill.plain_summary_fil,
    source_url: bill.source_url,
    not_stated: bill.not_stated,
  }));
  return <Gallery bills={bills} />;
}
