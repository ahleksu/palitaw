import { LANG_LABELS } from "@/lib/prompt";
import type { Lang } from "@/lib/types";
import { canSpend, spendGeminiTts, spendGrokTts, type GeminiUsage } from "@/lib/budget";

export const runtime = "nodejs";

// shortcut: a hard cap per request bounds cost until the per-IP limits and Turnstile land
const MAX_CHARS = 3000;

// Gemini first because its voice sounds more natural. Grok is the fallback when Gemini is busy or fails.
// The lite model is a second try with the same voice when the main model is busy.
// Each model has its own free daily quota (10 requests), so more models means more Gemini answers per day.
const GEMINI_TTS_MODELS = [
  process.env.GEMINI_TTS_MODEL || "gemini-3.8-flash-tts",
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
];

async function gemini(text: string) {
  for (const model of GEMINI_TTS_MODELS) {
    const audio = await geminiModel(model, text);
    if (audio) return audio;
  }
  return null;
}

async function geminiModel(model: string, text: string) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  // Send only the words to speak. Any style line or language hint gets read aloud too.
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } },
      },
    }),
  }).catch((error) => {
    console.error("gemini tts", model, String(error));
    return null;
  });
  if (!response?.ok) {
    if (response) console.error("gemini tts", model, response.status, (await response.text()).slice(0, 300));
    return null;
  }
  const data = (await response.json()) as {
    usageMetadata?: GeminiUsage;
    candidates?: { content?: { parts?: { inlineData?: { mimeType?: string; data?: string } }[] } }[];
  };
  await spendGeminiTts(model, data.usageMetadata);
  const audio = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!audio?.data) return null;
  const bytes = Buffer.from(audio.data, "base64");
  // Gemini returns a WAV file today. If it ever sends raw PCM, wrap it so browsers can play it.
  const wav = audio.mimeType?.includes("wav") ? bytes : pcmToWav(bytes, Number(audio.mimeType?.match(/rate=(\d+)/)?.[1] ?? 24000));
  return new Response(wav, { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store", "X-Voice": "gemini" } });
}

function pcmToWav(pcm: Buffer, rate: number) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function grok(text: string, lang: Lang) {
  const key = process.env.XAI_API_KEY;
  if (!key) return null;
  // Grok TTS does not list the Philippine languages, but it accepts their codes and speaks them.
  const response = await fetch("https://api.x.ai/v1/tts", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice_id: "ara", language: lang }),
  }).catch(() => null);
  if (!response?.ok || !response.body) return null;
  await spendGrokTts(text.length);
  return new Response(response.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Voice": "grok" } });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { text?: unknown; lang?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_CHARS) : "";
  const lang = typeof body?.lang === "string" && body.lang in LANG_LABELS ? (body.lang as Lang) : null;
  if (!text || !lang) {
    return Response.json({ error: "Kulang ang text o wika." }, { status: 400 });
  }
  if (!(await canSpend())) {
    return Response.json({ error: "Naabot na ang budget ng demo." }, { status: 503 });
  }
  const audio = (await gemini(text)) ?? (await grok(text, lang));
  return audio ?? Response.json({ error: "Hindi nabasa nang malakas." }, { status: 502 });
}
