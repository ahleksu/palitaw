"use client";

import { useLang } from "@/components/Language";
import { PalitawMark } from "@/components/PalitawMark";
import { LANDING } from "./landing-copy";

// The video files are added to public/demo/ separately. Until they exist, the ink frame
// behind the player keeps the 16:9 space and shows the Palitaw mark.
export function DemoVideo() {
  const { lang } = useLang();
  const copy = LANDING[lang].video;
  return (
    <section aria-labelledby="demo" className="border-b border-[#d5deee] bg-[#f4f7fc]">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:py-16">
        <div data-reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
          <div className="max-w-[36rem]">
            <p className="mono flex items-center gap-2 text-[0.8rem] text-[#3d4d66]">
              <span aria-hidden="true" className="h-px w-6 bg-[#0B4FD9]" />
              Demo
            </p>
            <h2 id="demo" className="mt-2 text-[1.7rem] leading-tight text-[#0C1B33] sm:text-[2rem]">
              {copy.title}
            </h2>
          </div>
          <p className="max-w-[24rem] text-[1rem] leading-relaxed text-[#3d4d66]">
            {copy.body}
          </p>
        </div>
        <div
          data-reveal
          style={{ "--pl-delay": "80ms" } as React.CSSProperties}
          className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-[#0C1B33] bg-[#0C1B33] shadow-[0_24px_48px_-28px_rgb(12_27_51_/_0.45)]"
        >
          <div aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center gap-2 pb-10 sm:gap-3">
            <PalitawMark size={56} />
            <span className="font-[family-name:var(--font-display)] text-[1.1rem] font-semibold text-white/80">
              Palitaw
            </span>
          </div>
          <video
            controls
            playsInline
            preload="metadata"
            poster="/demo/palitaw-pitch.jpg"
            src="/api/demo-video"
            aria-label={copy.label}
            className="relative h-full w-full bg-transparent object-contain"
          >
            <track kind="captions" srcLang="en" label="English" src="/demo/palitaw-pitch.vtt" default />
          </video>
        </div>
      </div>
    </section>
  );
}
