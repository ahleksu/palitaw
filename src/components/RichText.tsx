import { Fragment } from "react";

// Grok answers use a little markdown: **bold**, "- " bullets, and line breaks. Render only that much.
function inline(line: string) {
  return line.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-semibold text-[#0c1b33]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function RichText({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  const flush = () => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="list-disc space-y-1 pl-5">
        {bullets.map((item, index) => (
          <li key={index}>{inline(item)}</li>
        ))}
      </ul>,
    );
    bullets = [];
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      bullets.push(bullet[1]);
      continue;
    }
    flush();
    if (line) blocks.push(<p key={`p-${blocks.length}`}>{inline(line.replace(/^#+\s*/, ""))}</p>);
  }
  flush();
  return <div className="space-y-2 leading-relaxed">{blocks}</div>;
}

export function plainText(text: string) {
  return text.replace(/\*\*/g, "").replace(/^[-*•#]+\s*/gm, "");
}

// Bill numbers named in an answer, in the order they first appear, limited to bills the app has.
export function citedBills<T extends { bill_no: string }>(text: string, bills: T[]): T[] {
  const found: T[] = [];
  for (const match of text.matchAll(/\b(HB|SB)\s?0*(\d{1,5})\b/gi)) {
    const billNo = `${match[1].toUpperCase()} ${match[2]}`;
    const bill = bills.find((item) => item.bill_no === billNo);
    if (bill && !found.includes(bill)) found.push(bill);
  }
  return found;
}
