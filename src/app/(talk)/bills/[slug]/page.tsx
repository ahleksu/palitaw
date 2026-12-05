import { notFound } from "next/navigation";
import { BillDetail } from "@/components/BillDetail";
import { billBySlug } from "@/lib/bills";

export default async function BillPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bill = billBySlug(slug);
  if (!bill) notFound();
  return <BillDetail bill={bill} />;
}
