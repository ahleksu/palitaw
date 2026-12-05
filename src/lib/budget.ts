import { getCloudflareContext } from "@opennextjs/cloudflare";

// Total spend on Gemini and Grok, kept in one D1 row. When it reaches BUDGET_USD, the paid routes
// stop calling the providers: chat answers from the saved bills, and voice falls back to the device.
// Reset: npx wrangler d1 execute palitaw-budget --remote --command "UPDATE spend SET usd = 0"

// shortcut: fixed prices in USD per 1M tokens (Gemini TTS from the pricing page, December 2026).
// The Grok chat price, Gemini audio input, and Grok TTS are guessed on the high side. Update them if the providers change prices.
const GEMINI_TTS_OUT: Record<string, number> = {
  "gemini-3.8-flash-tts": 9,
  "gemini-3.8-flash-lite-tts": 6,
  "gemini-3.1-flash-tts-preview": 20,
  "gemini-2.5-flash-preview-tts": 10,
};
const GEMINI_TEXT_IN = 1;
const GEMINI_AUDIO_IN = 1;
const GEMINI_TEXT_OUT = 2.5;
const GROK_IN = 1.25;
const GROK_OUT = 2.5;
const GROK_TTS_PER_MILLION_CHARS = 30;

type D1 = {
  prepare(sql: string): {
    bind(...values: unknown[]): { run(): Promise<unknown> };
    first<T>(): Promise<T | null>;
  };
};

function store(): D1 | null {
  try {
    return (getCloudflareContext().env as unknown as { BUDGET?: D1 }).BUDGET ?? null;
  } catch {
    return null;
  }
}

export function budgetUsd() {
  return Number(process.env.BUDGET_USD || 5);
}

// Fails closed: if the spend cannot be read, no paid call is made.
// shortcut: requests already in flight when the cap is hit still finish, so spend can pass the cap by a few cents.
export async function canSpend() {
  const db = store();
  if (!db) return process.env.NODE_ENV === "development";
  try {
    const row = await db.prepare("SELECT usd FROM spend WHERE id = 1").first<{ usd: number }>();
    return (row?.usd ?? 0) < budgetUsd();
  } catch (error) {
    console.error("budget read failed", String(error));
    return false;
  }
}

async function addSpend(usd: number) {
  const db = store();
  if (!db || !(usd > 0)) return;
  await db
    .prepare("INSERT INTO spend (id, usd) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET usd = usd + excluded.usd")
    .bind(usd)
    .run()
    .catch((error) => console.error("budget write failed", String(error)));
}

const perMillion = (tokens: number | undefined, price: number) => ((tokens ?? 0) * price) / 1_000_000;

export type GrokUsage = {
  prompt_tokens?: number;
  completion_tokens?: number;
  completion_tokens_details?: { reasoning_tokens?: number };
};

export function spendGrok(usage: GrokUsage | undefined) {
  return addSpend(
    perMillion(usage?.prompt_tokens, GROK_IN) +
      perMillion((usage?.completion_tokens ?? 0) + (usage?.completion_tokens_details?.reasoning_tokens ?? 0), GROK_OUT),
  );
}

export type GeminiUsage = { promptTokenCount?: number; candidatesTokenCount?: number };

export function spendGeminiTts(model: string, usage: GeminiUsage | undefined) {
  return addSpend(perMillion(usage?.promptTokenCount, GEMINI_TEXT_IN) + perMillion(usage?.candidatesTokenCount, GEMINI_TTS_OUT[model] ?? 20));
}

export function spendGeminiTranscribe(usage: GeminiUsage | undefined) {
  return addSpend(perMillion(usage?.promptTokenCount, GEMINI_AUDIO_IN) + perMillion(usage?.candidatesTokenCount, GEMINI_TEXT_OUT));
}

export function spendGrokTts(characters: number) {
  return addSpend(perMillion(characters, GROK_TTS_PER_MILLION_CHARS));
}
