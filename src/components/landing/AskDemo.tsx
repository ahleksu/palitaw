"use client";

import { useState } from "react";
import { ArrowUpRight, Mic, RotateCcw } from "lucide-react";
import { PalitawMark } from "@/components/PalitawMark";
import type { Lang } from "@/lib/types";
import { LANDING } from "./landing-copy";

export type AskExample = {
  billNo: string;
  sections: string[];
  answerFil: string;
  answerEn: string;
  sourceUrl: string;
  sourceHost: string;
};

// Fixed bar heights (in px) so the waveform renders the same on the server and the client.
const BARS = [8, 14, 22, 12, 26, 18, 10, 24, 16, 28, 12, 20, 9, 22, 14, 18, 8, 12];

// "Sec. 24, Sec. 25" reads as "Sec. 24, 25" so the citation fits on one line.
function shortSections(sections: string[]): string {
  return sections.map((section, index) => (index === 0 ? section : section.replace(/^Sec\.\s*/, ""))).join(", ");
}

export function AskDemo({ example, lang }: { example: AskExample; lang: Lang }) {
  const [run, setRun] = useState(0);
  const copy = LANDING[lang].demo;
  // The data carries Filipino and English. The regional sentence is used only for the bill it was written for.
  const regional = example.billNo === "HB 1920" ? copy.hb1920Answer : undefined;
  const answer = lang === "en" ? example.answerEn : lang === "fil" ? example.answerFil : (regional ?? example.answerFil);

  return (
    <figure className="m-0 w-full" aria-label={copy.label}>
      <div className="overflow-hidden rounded-2xl border border-[#d5deee] bg-white shadow-[0_24px_48px_-28px_rgb(12_27_51_/_0.35)]">
        <div className="flex items-center justify-between gap-3 border-b border-[#d5deee] py-2 pr-2 pl-4">
          <div className="flex items-center gap-2">
            <PalitawMark size={28} />
            <span className="font-[family-name:var(--font-display)] text-[1rem] font-semibold text-[#0C1B33]">
              Palitaw
            </span>
            <span className="mono rounded-full bg-[#E8F0FE] px-2 py-0.5 text-[0.7rem] text-[#0B4FD9]">{copy.tag}</span>
          </div>
          <button
            type="button"
            onClick={() => setRun((value) => value + 1)}
            className="pl-press pl-motion-only inline-flex h-11 w-11 items-center justify-center rounded-full text-[#3d4d66] hover:bg-[#f4f7fc] hover:text-[#0C1B33]"
            aria-label={copy.replay}
            title={copy.replay}
          >
            <RotateCcw size={18} aria-hidden="true" />
          </button>
        </div>

        <ol key={run} className="flex flex-col gap-4 p-4 sm:p-5" role="list">
          {/* Question by voice */}
          <li className="pl-chat-in flex justify-end" style={{ "--pl-delay": "150ms" } as React.CSSProperties}>
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#0B4FD9] px-4 py-3 text-white">
              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Mic size={15} />
                </span>
                <span className="flex h-7 items-center gap-[3px]">
                  {BARS.map((height, index) => (
                    <span
                      key={index}
                      className="pl-wave-bar block w-[3px] rounded-full bg-white/85"
                      style={{ height, "--pl-bar": `${(index % 6) * 70}ms` } as React.CSSProperties}
                    />
                  ))}
                </span>
                <span className="pl-live-dot ml-1 h-2 w-2 shrink-0 rounded-full bg-[#9fc0ff]" />
              </div>
              <p className="mt-2 text-[1rem] leading-snug">
                <span className="sr-only">{copy.voice}: </span>
                {copy.question(example.billNo)}
              </p>
            </div>
          </li>

          {/* Answer, preceded by a short "reading the bill" pause */}
          <li className="grid">
            <div
              aria-hidden="true"
              className="pl-typing [grid-area:1/1] flex h-11 w-[4.5rem] items-center justify-center gap-1.5 self-start rounded-2xl rounded-bl-md bg-[#E8F0FE]"
            >
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="pl-typing-dot block h-2 w-2 rounded-full bg-[#0B4FD9]"
                  style={{ "--pl-bar": `${delay}ms` } as React.CSSProperties}
                />
              ))}
            </div>
            <div
              className="pl-chat-in [grid-area:1/1] max-w-full sm:max-w-[92%] rounded-2xl rounded-bl-md bg-[#E8F0FE] px-4 py-3 text-[#0C1B33]"
              style={{ "--pl-delay": "3300ms" } as React.CSSProperties}
            >
              <p className="text-[1rem] leading-relaxed">{answer}</p>
              <a
                href={example.sourceUrl}
                className="pl-cite pl-press mt-3 flex w-fit max-w-full items-center gap-3 rounded-lg border border-[#b8c9ee] bg-white py-2 pr-3 pl-3 text-[#0C1B33] no-underline hover:border-[#0B4FD9]"
              >
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="mono text-[0.7rem] text-[#3d4d66]">{copy.source}</span>
                  <span className="mono mt-0.5 text-[0.76rem] font-medium sm:text-[0.82rem]">
                    {example.billNo} · {shortSections(example.sections)}
                  </span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-[#0B4FD9]" />
                <span className="sr-only"> ({example.sourceHost})</span>
              </a>
            </div>
          </li>
        </ol>
      </div>
      <figcaption className="mt-3 text-[0.9rem] leading-relaxed text-[#3d4d66]">{copy.caption}</figcaption>
    </figure>
  );
}
