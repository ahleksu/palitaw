import { billByNo, cardFromBill, loadCebCache } from "@/lib/bills";
import { canSpend, spendGrok, type GrokUsage } from "@/lib/budget";
import type { CardText, Lang } from "@/lib/types";

export const runtime = "nodejs";

const memory = new Map<string, CardText>();

const LANG_NAME: Record<Lang, string> = {
  fil: "Filipino",
  en: "English",
  ceb: "Cebuano",
  ilo: "Ilocano",
  hil: "Hiligaynon",
  war: "Waray",
  bik: "Bikol",
};

export async function POST(request: Request) {
  const body = (await request.json()) as { bill_no?: string; lang?: Lang };
  const lang = body.lang ?? "fil";
  const bill = billByNo(body.bill_no ?? "");
  if (!bill) {
    return Response.json({ error: "Hindi binanggit sa panukala" }, { status: 404 });
  }
  const direct = cardFromBill(bill, lang);
  if (direct) return Response.json(direct);

  const cacheKey = `${lang}:${bill.bill_no}`;
  const remembered = memory.get(cacheKey);
  if (remembered) return Response.json(remembered);

  if (lang === "ceb") {
    const cached = loadCebCache()[bill.bill_no];
    if (cached) {
      const card = { ...cached, machine: true };
      memory.set(cacheKey, card);
      return Response.json(card);
    }
  }

  const key = process.env.XAI_API_KEY;
  if (!key) {
    return Response.json({ error: "Hindi naisalin. Walang XAI_API_KEY." }, { status: 503 });
  }

  if (!(await canSpend())) {
    return Response.json({ error: "Hindi naisalin." }, { status: 503 });
  }

  const source = cardFromBill(bill, "fil");
  const model = process.env.GROK_MODEL || "grok-4-fast";
  const response = await fetch("https://api.x.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `Translate the JSON string values into ${LANG_NAME[lang]}. Keep bill numbers, section numbers, peso amounts, and proper names. Do not add an opinion about the bill. Return JSON with the same keys.`,
        },
        { role: "user", content: JSON.stringify(source) },
      ],
    }),
  });
  if (!response.ok) {
    return Response.json({ error: "Hindi naisalin." }, { status: 502 });
  }
  const data = (await response.json()) as { usage?: GrokUsage; choices?: { message?: { content?: string } }[] };
  await spendGrok(data.usage);
  const text = data.choices?.[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(text) as CardText;
  const card: CardText = { ...parsed, machine: true };
  memory.set(cacheKey, card);
  return Response.json(card);
}
