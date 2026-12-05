import { LANG_LABELS, promptFor, SYSTEM_PROMPT } from "@/lib/prompt";
import { canSpend, spendGrok, type GrokUsage } from "@/lib/budget";
import type { Lang } from "@/lib/types";
import { localAnswer, runTool } from "@/lib/tools";

export const runtime = "nodejs";

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  tool_call_id?: string;
  tool_calls?: unknown;
};

const TOOLS = [
  {
    type: "function",
    function: {
      name: "search_bills",
      description: "Search the cached Philippine AI bills. Use this before answering a question.",
      parameters: {
        type: "object",
        properties: { query: { type: "string", description: "Words from the user question" } },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_bill",
      description: "Get one full JASPER record by bill number, for example HB 11007 or SB 25.",
      parameters: {
        type: "object",
        properties: { bill_no: { type: "string" } },
        required: ["bill_no"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "compare",
      description: "Compare one JASPER field across every cached bill. Field is J, A, S, P, E, or R.",
      parameters: {
        type: "object",
        properties: { field: { type: "string", enum: ["J", "A", "S", "P", "E", "R"] } },
        required: ["field"],
      },
    },
  },
];

export async function POST(request: Request) {
  const body = (await request.json()) as {
    messages?: { role: "user" | "assistant"; content: string }[];
    lang?: string;
  };
  const langLabel = body.lang && body.lang in LANG_LABELS ? LANG_LABELS[body.lang as Lang] : null;
  const incoming = body.messages ?? [];
  const lastUser = [...incoming].reverse().find((message) => message.role === "user");
  const key = process.env.XAI_API_KEY;
  if (!key || !lastUser || !(await canSpend())) {
    return Response.json({
      answer: localAnswer(lastUser?.content ?? ""),
      mode: "cache",
    });
  }

  const model = process.env.GROK_MODEL || "grok-4-fast";
  const messages: ChatMessage[] = [
    { role: "system", content: langLabel ? promptFor(langLabel) : SYSTEM_PROMPT },
    ...incoming.map((message) => ({ role: message.role, content: message.content })),
  ];

  try {
    for (let turn = 0; turn < 4; turn += 1) {
      const response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages,
          tools: TOOLS,
          tool_choice: "auto",
          temperature: 0.2,
        }),
      });
      if (!response.ok) {
        const detail = await response.text();
        console.error("grok chat failed", response.status, detail.slice(0, 400));
        return Response.json({ answer: localAnswer(lastUser.content), mode: "cache" });
      }
      const data = (await response.json()) as {
        usage?: GrokUsage;
        choices?: {
          message?: {
            content?: string | null;
            tool_calls?: { id: string; function: { name: string; arguments: string } }[];
          };
        }[];
      };
      await spendGrok(data.usage);
      const message = data.choices?.[0]?.message;
      if (!message) {
        return Response.json({ answer: localAnswer(lastUser.content), mode: "cache" });
      }
      if (!message.tool_calls?.length) {
        return Response.json({
          answer: message.content || localAnswer(lastUser.content),
          mode: "grok",
        });
      }
      messages.push({
        role: "assistant",
        content: message.content ?? "",
        tool_calls: message.tool_calls,
      });
      for (const call of message.tool_calls) {
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}") as Record<string, unknown>;
        } catch {
          args = {};
        }
        const result = runTool(call.function.name, args);
        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(result),
        });
      }
    }
  } catch (error) {
    console.error(error);
  }

  return Response.json({ answer: localAnswer(lastUser.content), mode: "cache" });
}
