import { canSpend, spendGeminiTranscribe, type GeminiUsage } from "@/lib/budget";
import { LANG_LABELS } from "@/lib/prompt";
import type { Lang } from "@/lib/types";

export const runtime = "nodejs";

// About two minutes of 16 kHz mono WAV, which is what the browser recorder sends.
const MAX_BYTES = 4_000_000;
const MODELS = [process.env.GEMINI_STT_MODEL || "gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

export async function POST(request: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "Walang GEMINI_API_KEY sa server." }, { status: 503 });
  if (!(await canSpend())) return Response.json({ error: "Naabot na ang budget ng demo." }, { status: 503 });
  const lang = new URL(request.url).searchParams.get("lang") ?? "fil";
  const label = lang in LANG_LABELS ? LANG_LABELS[lang as Lang] : "Filipino";
  const audio = Buffer.from(await request.arrayBuffer());
  if (!audio.length || audio.length > MAX_BYTES || audio.subarray(0, 4).toString() !== "RIFF") {
    return Response.json({ error: "Hindi tamang audio." }, { status: 400 });
  }
  const prompt = `Transcribe this recording word for word. The speaker most likely uses ${label}, and may mix in English or another Philippine language. Write exactly what was said, in the language spoken. Do not translate, answer, or add anything. If there is no speech, return nothing.`;
  for (const model of MODELS) {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ inlineData: { mimeType: "audio/wav", data: audio.toString("base64") } }, { text: prompt }] }],
        generationConfig: { temperature: 0 },
      }),
    }).catch((error) => {
      console.error("gemini transcribe", model, String(error));
      return null;
    });
    if (!response?.ok) {
      if (response) console.error("gemini transcribe", model, response.status, (await response.text()).slice(0, 300));
      continue;
    }
    const data = (await response.json()) as { usageMetadata?: GeminiUsage; candidates?: { content?: { parts?: { text?: string }[] } }[] };
    await spendGeminiTranscribe(data.usageMetadata);
    const text = (data.candidates?.[0]?.content?.parts ?? []).map((part) => part.text ?? "").join("").trim();
    return Response.json({ text: text.replace(/^["“]|["”]$/g, "") });
  }
  return Response.json({ error: "Hindi naisulat ang sinabi mo." }, { status: 502 });
}
