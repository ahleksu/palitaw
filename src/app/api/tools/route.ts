import { runTool } from "@/lib/tools";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json()) as { name?: string; arguments?: Record<string, unknown> };
  const name = body.name ?? "";
  const args = body.arguments ?? {};
  return Response.json(runTool(name, args));
}
