import { CompareTable } from "@/components/CompareTable";
import { loadBills } from "@/lib/bills";

export default function ComparePage() {
  return <CompareTable bills={loadBills()} />;
}
