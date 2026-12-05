"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { speakText, useLang } from "./Language";
import { talkCopy } from "./talk-copy";
import type { Bill, CardText } from "@/lib/types";

const STEPS = ["isinampa", "komite", "plenaryo", "senado", "batas"] as const;

export function BillDetail({ bill }: { bill: Bill }) {
  const { lang, copy } = useLang();
  const [card, setCard] = useState<CardText | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (lang === "fil") {
      setCard(null);
      return;
    }
    let cancel = false;
    setPending(true);
    void fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bill_no: bill.bill_no, lang }),
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as CardText;
      })
      .then((next) => {
        if (!cancel) setCard(next);
      })
      .finally(() => {
        if (!cancel) setPending(false);
      });
    return () => {
      cancel = true;
    };
  }, [lang, bill.bill_no]);

  const text = {
    summary: card?.summary || bill.plain_summary_fil,
    J: card?.J || bill.J.text_fil,
    A: card?.A || bill.A.text_fil,
    S: card?.S || bill.S.text_fil,
    P: card?.P || bill.P.text_fil,
    E: card?.E || bill.E.text_fil,
    obligations: card?.obligations || bill.R.obligations_fil,
    rights: card?.rights || bill.R.citizen_rights_fil,
  };
  const sections = {
    J: bill.J.sections,
    A: bill.A.sections,
    S: bill.S.sections,
    P: bill.P.sections,
    E: bill.E.sections,
    R: bill.R.sections,
  };
  const answers = {
    J: text.J,
    A: text.A,
    S: text.S,
    P: text.P,
    E: text.E,
    R: `${copy.obligations}: ${text.obligations} ${copy.rights}: ${text.rights}`,
  };
  const aloud = [text.summary, ...copy.jasper.map((item) => `${item.q} ${answers[item.key]}`)].join(" ");

  return (
    <article>
      <p className="mono text-[0.8rem] text-[#3d4d66]">
        <Link href="/ask">{copy.back}</Link>
      </p>
      <h1 className="mt-3 text-[1.7rem] leading-snug">{bill.short_title}</h1>
      <p className="mono mt-2 text-[0.85rem] text-[#3d4d66]">
        {bill.bill_no} · {bill.authors.join(", ")}
      </p>
      <ol className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
        {STEPS.map((step) => (
          <li
            key={step}
            aria-current={step === bill.status_step ? "step" : undefined}
            className={step === bill.status_step ? "font-medium text-[#0B4FD9]" : "text-[#3d4d66]"}
          >
            {talkCopy(lang).statuses[STEPS.indexOf(step)]}
          </li>
        ))}
      </ol>
      <p className="mt-5 leading-relaxed">{pending ? copy.translating : text.summary}</p>
      {lang !== "fil" ? <p className="mono mt-2 text-[0.8rem] text-[#3d4d66]">{copy.machine}</p> : null}
      <p className="mt-3 text-[1rem]">{copy.notLaw}</p>
      <div className="mt-4 flex flex-wrap gap-4">
        <button type="button" className="min-h-12 text-[#0B4FD9] underline" onClick={() => speakText(aloud, lang)}>
          {copy.read}
        </button>
        <a className="inline-flex min-h-12 items-center underline" href={bill.source_url} target="_blank" rel="noreferrer">
          {copy.original}
        </a>
      </div>
      <p className="mono mt-4 text-[0.8rem]">{copy.aiNote}</p>
      {lang !== "fil" && lang !== "en" ? (
        <p className="mt-2 text-[0.95rem] text-[#3d4d66]">
          Babasahin ito ng Grok voice. Bago pa ito sa wikang ito, kaya puwedeng hindi tama ang punto.
        </p>
      ) : null}
      <div className="mt-6 border-t border-[#0C1B33]">
        {copy.jasper.map((item) => (
          <section key={item.key} className="border-b border-[#d5deee] py-4">
            <h2 className="text-[1.15rem]">{item.q}</h2>
            <p className="mono mt-2 text-[0.8rem] text-[#3d4d66]">{sections[item.key].join(" · ")}</p>
            <p className="mt-2 leading-relaxed">{answers[item.key]}</p>
            <button
              type="button"
              className="mt-2 min-h-12 text-[#0B4FD9] underline"
              onClick={() => speakText(`${item.q} ${answers[item.key]}`, lang)}
            >
              {copy.read}
            </button>
          </section>
        ))}
      </div>
    </article>
  );
}
