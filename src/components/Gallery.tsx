"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ExternalLink, MessageCircle, Scale } from "lucide-react";
import { useLang } from "./Language";
import { useTalk } from "./TalkShell";
import { talkCopy } from "./talk-copy";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type GalleryBill = {
  slug: string;
  bill_no: string;
  chamber: string;
  short_title: string;
  authors: string[];
  status_step: "isinampa" | "komite" | "plenaryo" | "senado" | "batas";
  summary_fil: string;
  source_url: string;
  not_stated: string[];
};

const STEPS = ["isinampa", "komite", "plenaryo", "senado", "batas"] as const;

const JASPER = ["J", "A", "S", "P", "E", "R"] as const;

export function Gallery({ bills }: { bills: GalleryBill[] }) {
  const { lang, copy } = useLang();
  const ui = talkCopy(lang);
  const { ask } = useTalk();
  const [summaries, setSummaries] = useState<Record<string, string>>({});

  useEffect(() => {
    if (lang === "fil") {
      setSummaries({});
      return;
    }
    let cancel = false;
    void Promise.all(
      bills.map(async (bill) => {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bill_no: bill.bill_no, lang }),
        });
        if (!response.ok) return [bill.bill_no, bill.summary_fil] as const;
        const data = (await response.json()) as { summary?: string };
        return [bill.bill_no, data.summary || bill.summary_fil] as const;
      }),
    ).then((rows) => {
      if (cancel) return;
      setSummaries(Object.fromEntries(rows));
    });
    return () => {
      cancel = true;
    };
  }, [lang, bills]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[1.7rem] text-[#0C1B33]">{copy.proposals}</h1>
          <p className="mt-1 max-w-xl text-[0.95rem] text-[#3d4d66]">{ui.intro2(bills.length)}</p>
        </div>
        <Button asChild variant="outline" className="h-11 no-underline">
          <Link href="/compare">
            <Scale /> {copy.compare}
          </Link>
        </Button>
      </div>
      {lang !== "fil" ? <p className="mono mt-3 text-[0.8rem] text-[#3d4d66]">{copy.machine}</p> : null}

      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {bills.map((bill) => {
          const current = STEPS.indexOf(bill.status_step);
          return (
            <li key={bill.bill_no} className="flex">
              <Card className="w-full gap-0 py-0 shadow-none ring-[#d5deee] transition-shadow hover:shadow-md">
                <button
                  type="button"
                  className="group flex flex-1 flex-col gap-3 p-5 text-left"
                  aria-label={`${ui.askThis}: ${bill.bill_no}, ${bill.short_title}`}
                  onClick={() => ask(ui.seed(bill.bill_no, bill.short_title))}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="mono text-[0.85rem] font-medium text-[#0c1b33]">{bill.bill_no}</span>
                    <Badge variant="secondary">{bill.chamber === "Senate" ? ui.senate : ui.house}</Badge>
                    <Badge variant="outline">{ui.statuses[current]}</Badge>
                  </span>

                  <span className="font-[family-name:var(--font-display)] text-[1.2rem] font-semibold leading-snug text-[#0c1b33]">
                    {bill.short_title}
                  </span>
                  <span className="line-clamp-1 text-[0.85rem] text-[#3d4d66]">{bill.authors.join(", ")}</span>

                  <span className="block">
                    <span className="flex gap-1" aria-hidden="true">
                      {STEPS.map((step, index) => (
                        <span key={step} className={cn("h-1.5 flex-1 rounded-full", index <= current ? "bg-[#0b4fd9]" : "bg-[#d5deee]")} />
                      ))}
                    </span>
                    <span className="mt-1 block text-[0.75rem] text-[#3d4d66]">
                      {ui.step} {current + 1} {ui.of} {STEPS.length}: {ui.statuses[current]}
                    </span>
                  </span>

                  <span className="line-clamp-3 text-[0.95rem] leading-relaxed text-[#0c1b33]">
                    {summaries[bill.bill_no] || bill.summary_fil}
                  </span>

                  <span className="flex items-center gap-1">
                    <span className="mr-1 text-[0.7rem] font-medium tracking-wide text-[#3d4d66]">JASPER</span>
                    {JASPER.map((key) => {
                      const stated = !bill.not_stated.includes(key);
                      return (
                        <span
                          key={key}
                          title={`${key}: ${stated ? ui.stated : ui.notStated}`}
                          className={cn(
                            "mono grid size-6 place-items-center rounded-md text-[0.7rem]",
                            stated ? "bg-[#e8f0fe] text-[#0b4fd9]" : "border border-dashed border-[#b8c4d9] text-[#8a97ad]",
                          )}
                        >
                          {key}
                          <span className="sr-only"> {stated ? ui.stated : ui.notStated}</span>
                        </span>
                      );
                    })}
                  </span>

                  <span className="mt-auto inline-flex items-center gap-2 pt-1 font-medium text-[#0b4fd9]">
                    <MessageCircle className="size-4" /> {ui.askThis}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>

                <span className="flex items-center gap-1 border-t border-[#d5deee] px-3 py-2">
                  <Button asChild variant="ghost" className="h-10 text-[#0c1b33] no-underline">
                    <Link href={`/bills/${bill.slug}`}>{ui.open}</Link>
                  </Button>
                  <Button asChild variant="ghost" className="h-10 text-[#0c1b33] no-underline">
                    <a href={bill.source_url} target="_blank" rel="noreferrer">
                      {ui.official} <ExternalLink />
                    </a>
                  </Button>
                </span>
              </Card>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
