// Merge freshly extracted bills into the cached bills, matched by bill_no.
// New values win, but fields the extraction does not write (status_step, date_filed, text_en) stay.
// Cached bills with no new extraction stay as they are. New bills go at the end.
const PARTS = ["J", "A", "S", "P", "E", "R"];

export function mergeBills(cached, extracted) {
  const merged = cached.map((bill) => ({ ...bill }));
  for (const fresh of extracted) {
    const i = merged.findIndex((bill) => bill.bill_no === fresh.bill_no);
    if (i < 0) {
      merged.push(fresh);
      continue;
    }
    const old = merged[i];
    const next = { ...old, ...fresh };
    for (const part of PARTS) {
      if (old[part] || fresh[part]) next[part] = { ...old[part], ...fresh[part] };
    }
    merged[i] = next;
  }
  return merged;
}
