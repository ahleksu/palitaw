"use client";

import Link from "next/link";
import { LANGS, useLang } from "./Language";
import { PalitawMark } from "./PalitawMark";
import { talkCopy } from "./talk-copy";

export function Masthead({ navy = false }: { navy?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <header className={navy ? "bg-[#0A44BD] text-white" : "border-b border-[#0C1B33] bg-white text-[#0C1B33]"}>
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <PalitawMark size={32} />
          <span
            className="font-[family-name:var(--font-display)] text-[1.35rem] font-semibold tracking-tight"
            style={{ color: navy ? "white" : "#0C1B33" }}
          >
            Palitaw
          </span>
        </Link>
        <label className="flex items-center gap-2 text-[1rem]">
          <span className="mono text-[0.8rem]" style={{ color: navy ? "white" : "#3d4d66" }}>
            {talkCopy(lang).language}
          </span>
          <select
            className="tap min-h-12 border border-[#0C1B33] bg-white px-3 text-[#0C1B33]"
            value={lang}
            aria-label={talkCopy(lang).language}
            onChange={(event) => setLang(event.target.value as typeof lang)}
          >
            {LANGS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </header>
  );
}
