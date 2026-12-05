import { Masthead } from "@/components/Chrome";
import { DemoVideo } from "@/components/landing/DemoVideo";
import { Hero } from "@/components/landing/Hero";
import { RevealRoot } from "@/components/landing/Reveal";
import { LandingFooter, LandingSections, type SourceExample } from "@/components/landing/Sections";
import { billSlug, loadBills } from "@/lib/bills";
import type { Bill } from "@/lib/types";

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function firstSentence(text: string): string {
  return text.split(/(?<=\.)\s/)[0] ?? text;
}

// Server component: reads the bill data and passes plain values to the client sections,
// which pick their words from landing-copy.ts in the current language.
export default function HomePage() {
  const bills = loadBills();
  const house = bills.find((bill) => bill.bill_no === "HB 1920") ?? bills.find((bill) => bill.chamber === "House");
  const senate = bills.find((bill) => bill.chamber === "Senate");

  const examples: SourceExample[] = [];
  if (house) {
    examples.push({ billNo: house.bill_no, part: "P", sections: house.P.sections, sourceUrl: house.source_url, sourceHost: hostOf(house.source_url) });
  }
  if (senate) {
    examples.push({ billNo: senate.bill_no, part: "E", sections: senate.E.sections, sourceUrl: senate.source_url, sourceHost: hostOf(senate.source_url) });
  }

  const stepCounts = { isinampa: 0, komite: 0, plenaryo: 0, senado: 0, batas: 0 } satisfies Record<Bill["status_step"], number>;
  for (const bill of bills) stepCounts[bill.status_step] += 1;

  const askExample = house
    ? {
        billNo: house.bill_no,
        sections: house.P.sections,
        answerFil: firstSentence(house.P.text_fil),
        answerEn: firstSentence(house.P.text_en),
        sourceUrl: house.source_url,
        sourceHost: hostOf(house.source_url),
      }
    : null;

  return (
    <>
      <Masthead navy />
      <RevealRoot />
      <main>
        <Hero billCount={bills.length} example={askExample} />
        <DemoVideo />
        <LandingSections
          examples={examples}
          stepCounts={stepCounts}
          bills={bills.map((bill) => ({
            bill_no: bill.bill_no,
            short_title: bill.short_title,
            chamber: bill.chamber,
            status_step: bill.status_step,
            href: `/bills/${billSlug(bill.bill_no)}`,
          }))}
        />
      </main>
      <LandingFooter />
    </>
  );
}
