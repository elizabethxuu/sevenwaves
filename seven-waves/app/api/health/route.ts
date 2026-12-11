import { getStats, redis, VERSION } from "../../../lib/store";

export const dynamic = "force-dynamic";

/** Public status check for uptime monitors and directory reviewers. */
export async function GET() {
  let storage: "upstash" | "memory" | "error" = redis ? "upstash" : "memory";
  let usage: Record<string, number> | null = null;
  if (redis) {
    try {
      await redis.ping();
    } catch {
      storage = "error";
    }
  }
  try {
    usage = await getStats();
  } catch {}
  return Response.json(
    {
      status: storage === "error" ? "degraded" : "ok",
      name: "seven-waves",
      version: VERSION,
      transport: "streamable-http",
      endpoint: "/api/mcp",
      tools: 12,
      prompts: 1,
      resources: 2,
      storage,
      usage,
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
