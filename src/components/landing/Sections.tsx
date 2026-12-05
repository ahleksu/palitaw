"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useLang } from "@/components/Language";
import { talkCopy } from "@/components/talk-copy";
import type { Bill } from "@/lib/types";
import { LANDING } from "./landing-copy";

export type SourceExample = {
  billNo: string;
  part: "P" | "E";
  sections: string[];
  sourceUrl: string;
  sourceHost: string;
};

export type BillCard = Pick<Bill, "bill_no" | "short_title" | "chamber" | "status_step"> & { href: string };

const STEP_ORDER: Bill["status_step"][] = ["isinampa", "komite", "plenaryo", "senado", "batas"];
const JASPER_KEYS = ["J", "A", "S", "P", "E", "R"] as const;

const LANGUAGES: { name: string; code: string }[] = [
  { name: "Filipino", code: "fil" },
  { name: "Taglish", code: "fil + en" },
  { name: "English", code: "en" },
  { name: "Cebuano", code: "ceb" },
  { name: "Ilocano", code: "ilo" },
  { name: "Hiligaynon", code: "hil" },
  { name: "Waray", code: "war" },
  { name: "Bikol", code: "bik" },
];

// Stagger for items that reveal together. Capped so long lists do not feel slow.
function stagger(index: number): React.CSSProperties {
  return { "--pl-delay": `${Math.min(index, 6) * 70}ms` } as React.CSSProperties;
}

function SectionHead({ id, kicker, title, children }: { id: string; kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div data-reveal className="max-w-[40rem]">
      <p className="mono flex items-center gap-2 text-[0.8rem] text-[#3d4d66]">
        <span aria-hidden="true" className="h-px w-6 bg-[#0B4FD9]" />
        {kicker}
      </p>
      <h2 id={id} className="mt-2 text-[1.7rem] leading-tight text-balance text-[#0C1B33] sm:text-[2.1rem]">
        {title}
      </h2>
      {children ? <div className="mt-4 text-[1.05rem] leading-relaxed text-[#3d4d66]">{children}</div> : null}
    </div>
  );
}

function MicGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
    </svg>
  );
}

export function LandingSections({
  examples,
  bills,
  stepCounts,
}: {
  examples: SourceExample[];
  bills: BillCard[];
  stepCounts: Record<Bill["status_step"], number>;
}) {
  const { lang, copy: appCopy } = useLang();
  const copy = LANDING[lang];

  return (
    <>
      {/* Voice */}
      <section aria-labelledby="boses" className="border-b border-[#d5deee]">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2 md:gap-12 lg:py-20">
          <SectionHead id="boses" kicker={copy.voice.kicker} title={copy.voice.title}>
            <p>{copy.voice.body}</p>
            <p className="mt-3">
              {copy.voice.fallback[0]}
              <span className="font-medium text-[#0C1B33]">{appCopy.read}</span>
              {copy.voice.fallback[1]}
            </p>
          </SectionHead>
          <div data-reveal style={stagger(1)}>
            <div className="flex items-center gap-3 text-[#0C1B33]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B4FD9] text-white">
                <MicGlyph />
              </span>
              <h3 className="text-[1.15rem]">{copy.voice.languages}</h3>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4" role="list">
              {LANGUAGES.map((language) => (
                <li key={language.name} className="rounded-xl border border-[#d5deee] bg-white px-3 py-3">
                  <span className="block font-medium text-[#0C1B33]">{language.name}</span>
                  <span className="mono block text-[0.75rem] text-[#3d4d66]">{language.code}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.95rem] leading-relaxed text-[#3d4d66]">{copy.voice.languagesNote(talkCopy(lang).language)}</p>
          </div>
        </div>
      </section>

      {/* JASPER */}
      <section aria-labelledby="jasper" className="border-b border-[#d5deee] bg-[#f4f7fc]">
        <div className="mx-auto max-w-5xl px-4 py-16 lg:py-20">
          <SectionHead id="jasper" kicker="JASPER" title={copy.jasper.title}>
            <p>{copy.jasper.body}</p>
          </SectionHead>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {JASPER_KEYS.map((key, index) => {
              const item = copy.jasper.items[key];
              return (
                <li key={key} data-reveal style={stagger(index)} className="flex gap-4 rounded-xl border border-[#d5deee] bg-white p-5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#E8F0FE] font-[family-name:var(--font-display)] text-[1.4rem] font-semibold leading-none text-[#0B4FD9]"
                  >
                    {key}
                  </span>
                  <div>
                    <h3 className="text-[1.1rem] text-[#0C1B33]">
                      <span className="sr-only">{key}: </span>
                      {item.name}
                    </h3>
                    <p className="mt-1 leading-relaxed">{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Sources */}
      <section aria-labelledby="pinagmulan" className="border-b border-[#d5deee]">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-16 md:grid-cols-2 md:gap-12 lg:py-20">
          <SectionHead id="pinagmulan" kicker={copy.sources.kicker} title={copy.sources.title}>
            <p>{copy.sources.body}</p>
            <p className="mt-3">
              {copy.sources.notStatedLead}
              <q className="font-medium text-[#0C1B33]">{copy.sources.notStated}</q>
            </p>
          </SectionHead>
          <div data-reveal style={stagger(1)}>
            <h3 className="text-[1.15rem] text-[#0C1B33]">{copy.sources.examples}</h3>
            <ul className="mt-4 flex flex-col gap-3" role="list">
              {examples.map((example) => (
                <li key={example.billNo}>
                  <a
                    href={example.sourceUrl}
                    className="pl-lift flex items-start justify-between gap-4 rounded-xl border border-[#d5deee] bg-white p-5 no-underline"
                  >
                    <span className="min-w-0">
                      <span className="mono block text-[0.85rem] text-[#0C1B33]">
                        {example.billNo} · {example.part} ({copy.sources.parts[example.part]})
                      </span>
                      <span className="mono mt-1 block text-[0.8rem] text-[#3d4d66]">{example.sections.join(", ")}</span>
                      <span className="mt-3 block font-medium text-[#0B4FD9] underline underline-offset-4">{copy.sources.open}</span>
                      <span className="mono block break-words text-[0.8rem] text-[#3d4d66]">{example.sourceHost}</span>
                    </span>
                    <ArrowUpRight size={20} aria-hidden="true" className="pl-arrow mt-0.5 shrink-0 text-[#0B4FD9]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Compare and status */}
      <section aria-labelledby="ihambing" className="border-b border-[#d5deee] bg-[#f4f7fc]">
        <div className="mx-auto max-w-5xl px-4 py-16 lg:py-20">
          <SectionHead id="ihambing" kicker={copy.compare.kicker} title={copy.compare.title}>
            <p>{copy.compare.body}</p>
          </SectionHead>
          <div data-reveal style={stagger(1)}>
            <h3 className="mt-10 text-[1.15rem] text-[#0C1B33]">{copy.compare.steps}</h3>
            <ol className="relative mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-4" role="list">
              <span aria-hidden="true" className="pl-rail absolute top-[1.1rem] right-0 left-0 hidden h-px bg-[#0C1B33] lg:block" />
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-[1.1rem] w-px bg-[#d5deee] lg:hidden" />
              {STEP_ORDER.map((step, index) => {
                const count = stepCounts[step];
                const label = copy.compare.step[step];
                return (
                  <li key={step} className="relative flex gap-4 lg:block">
                    <span
                      className={`mono relative inline-flex h-[2.2rem] w-[2.2rem] shrink-0 items-center justify-center rounded-full border text-[0.8rem] ${
                        count > 0 ? "border-[#0B4FD9] bg-[#0B4FD9] text-white" : "border-[#b8c4d9] bg-white text-[#3d4d66]"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="lg:mt-4">
                      <p className="font-[family-name:var(--font-display)] text-[1.15rem] font-semibold text-[#0C1B33]">{label.label}</p>
                      <p className="mt-1 text-[0.95rem] leading-snug">{label.note}</p>
                      <p className="mono mt-2 text-[0.75rem] text-[#3d4d66]">{copy.compare.inData(count)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Link
              href="/compare"
              className="pl-press mt-10 inline-flex min-h-12 items-center gap-2 bg-[#0B4FD9] px-6 font-medium text-white no-underline hover:bg-[#0A44BD]"
            >
              {copy.hero.compare}
              <ArrowRight size={18} aria-hidden="true" className="pl-arrow" />
            </Link>
          </div>
        </div>
      </section>

      {/* Bills */}
      <section aria-labelledby="mga-panukala" className="border-b border-[#d5deee]">
        <div className="mx-auto max-w-5xl px-4 py-16 lg:py-20">
          <SectionHead id="mga-panukala" kicker="20th Congress" title={copy.bills.title} />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {bills.map((bill, index) => (
              <li key={bill.bill_no} data-reveal style={stagger(index)}>
                <Link
                  href={bill.href}
                  className="pl-lift flex h-full flex-col rounded-xl border border-[#d5deee] bg-white p-5 text-[#0C1B33] no-underline"
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="mono text-[0.85rem] font-medium">{bill.bill_no}</span>
                    <span className="mono rounded-full bg-[#E8F0FE] px-2 py-0.5 text-[0.7rem] text-[#0B4FD9]">
                      {copy.bills.chamber[bill.chamber]}
                    </span>
                  </span>
                  <span className="mt-3 block font-[family-name:var(--font-display)] text-[1.1rem] font-semibold leading-snug">
                    {bill.short_title}
                  </span>
                  <span className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="mono text-[0.75rem] text-[#3d4d66]">{copy.compare.step[bill.status_step].label}</span>
                    <ArrowRight size={18} aria-hidden="true" className="pl-arrow shrink-0 text-[#0B4FD9]" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing call to action */}
      <section aria-labelledby="magtanong" className="bg-[#0C1B33] text-white">
        <div data-reveal className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-16 md:flex-row md:items-center md:justify-between lg:py-20">
          <div className="max-w-[34rem]">
            <h2 id="magtanong" className="text-[1.8rem] leading-tight text-balance text-white sm:text-[2.2rem]">
              {copy.closing.title}
            </h2>
            <p className="mt-3 text-[1.05rem] leading-relaxed text-white/75">{copy.closing.body}</p>
          </div>
          <Link
            href="/ask"
            className="pl-press inline-flex min-h-12 shrink-0 items-center gap-2 self-start bg-white px-6 font-medium text-[#0C1B33] no-underline hover:bg-[#E8F0FE] md:self-auto"
          >
            Ask Palitaw AI
            <ArrowRight size={18} aria-hidden="true" className="pl-arrow" />
          </Link>
        </div>
      </section>
    </>
  );
}

export function LandingFooter() {
  const { lang } = useLang();
  return (
    <footer className="border-t border-[#0C1B33]">
      <div className="mx-auto max-w-5xl px-4 py-8 text-[0.95rem] leading-relaxed text-[#3d4d66]">
        <p>{LANDING[lang].footer}</p>
      </div>
    </footer>
  );
}
