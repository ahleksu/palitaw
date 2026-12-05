"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/components/Language";
import { AskDemo, type AskExample } from "./AskDemo";
import { LANDING } from "./landing-copy";
import "./landing.css";

export function Hero({ billCount, example }: { billCount: number; example: AskExample | null }) {
  const { lang } = useLang();
  const copy = LANDING[lang].hero;
  const rise = (ms: number) => ({ "--pl-delay": `${ms}ms` }) as React.CSSProperties;
  return (
    <section aria-labelledby="hero-title" className="border-b border-[#d5deee]">
      <div className="mx-auto grid max-w-5xl gap-12 px-4 pt-10 pb-14 sm:pt-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14 lg:py-20">
        <div>
          <p className="pl-rise mono flex items-center gap-2 text-[0.8rem] text-[#3d4d66]" style={rise(0)}>
            <span aria-hidden="true" className="h-px w-6 bg-[#0B4FD9]" />
            20th Congress · {billCount} {copy.bills}
          </p>
          <h1
            id="hero-title"
            className="pl-rise mt-4 max-w-[16ch] text-[2.3rem] leading-[1.06] text-balance text-[#0C1B33] sm:text-[3rem] lg:text-[3.3rem]"
            style={rise(60)}
          >
            {copy.title}
          </h1>
          <p className="pl-rise mt-6 max-w-[34rem] text-[1.1rem] leading-relaxed text-[#3d4d66]" style={rise(120)}>
            {copy.body}
          </p>
          <div className="pl-rise mt-8 flex flex-wrap items-center gap-3" style={rise(180)}>
            <Link
              href="/ask"
              className="pl-press inline-flex min-h-12 items-center gap-2 bg-[#0B4FD9] px-6 font-medium text-white no-underline hover:bg-[#0A44BD]"
            >
              Ask Palitaw AI
              <ArrowRight size={18} aria-hidden="true" className="pl-arrow" />
            </Link>
            <Link
              href="/compare"
              className="pl-press inline-flex min-h-12 items-center border border-[#0C1B33] px-5 font-medium text-[#0C1B33] no-underline hover:bg-[#f4f7fc]"
            >
              {copy.compare}
            </Link>
          </div>
          <p
            className="pl-rise mt-8 max-w-[34rem] border-l-2 border-[#0C1B33] pl-4 text-[0.95rem] leading-relaxed text-[#0C1B33]"
            style={rise(240)}
          >
            {copy.note}
          </p>
        </div>
        {example ? (
          <div className="pl-rise mx-auto w-full max-w-[30rem] lg:max-w-none" style={rise(200)}>
            <AskDemo example={example} lang={lang} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
