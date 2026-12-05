"use client";

import { useEffect, useState } from "react";
import { useLang } from "./Language";
import { talkCopy } from "./talk-copy";
import type { Bill, CardText } from "@/lib/types";

export function CompareTable({ bills }: { bills: Bill[] }) {
  const { lang, copy } = useLang();
  const ui = talkCopy(lang);
  const bodies = new Set(bills.map((bill) => bill.E.body_name).filter(Boolean));
  const [cards, setCards] = useState<Record<string, CardText>>({});
  const [pending, setPending] = useState(false);

  // Same translation endpoint and cache as the bill page.
  useEffect(() => {
    if (lang === "fil") {
      setCards({});
      return;
    }
    let cancel = false;
    setPending(true);
    void Promise.all(
      bills.map(async (bill) => {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bill_no: bill.bill_no, lang }),
        }).catch(() => null);
        return [bill.bill_no, response?.ok ? ((await response.json()) as CardText) : null] as const;
      }),
    ).then((rows) => {
      if (cancel) return;
      setCards(Object.fromEntries(rows.filter((row): row is [string, CardText] => row[1] !== null)));
      setPending(false);
    });
    return () => {
      cancel = true;
    };
  }, [lang, bills]);

  const read: Record<"J" | "A" | "S" | "P" | "E" | "R", (bill: Bill) => string> = {
    J: (bill) => cards[bill.bill_no]?.J || bill.J.text_fil,
    A: (bill) => cards[bill.bill_no]?.A || bill.A.text_fil,
    S: (bill) => cards[bill.bill_no]?.S || bill.S.text_fil,
    P: (bill) => cards[bill.bill_no]?.P || bill.P.text_fil,
    E: (bill) => `${bill.E.body_name}. ${cards[bill.bill_no]?.E || bill.E.text_fil}`,
    R: (bill) => cards[bill.bill_no]?.rights || bill.R.citizen_rights_fil,
  };
  const enforcer = copy.jasper.find((item) => item.key === "E")?.q ?? "";

  return (
    <section>
      <h1 className="text-[1.7rem]">{enforcer}</h1>
      <p className="mt-3 max-w-[40rem] leading-relaxed">{ui.compareIntro(bodies.size, bills.length)}</p>
      {lang !== "fil" ? (
        <p className="mono mt-3 text-[0.8rem] text-[#3d4d66]">{pending ? copy.translating : copy.machine}</p>
      ) : null}
      <div className="mt-6 overflow-x-auto border-t border-[#0C1B33]">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#0C1B33]">
              <th className="py-3 pr-4 font-semibold">JASPER</th>
              {bills.map((bill) => (
                <th key={bill.bill_no} className="mono py-3 pr-4 text-[0.8rem] font-normal">
                  {bill.bill_no}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {copy.jasper.map(({ key, q }) => (
              <tr key={key} className={key === "E" ? "bg-[#F4F7FC]" : undefined}>
                <th className="border-b border-[#d5deee] py-3 pr-4 align-top font-semibold">{q}</th>
                {bills.map((bill) => (
                  <td key={bill.bill_no} className="border-b border-[#d5deee] py-3 pr-4 align-top leading-relaxed">
                    {read[key](bill)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
