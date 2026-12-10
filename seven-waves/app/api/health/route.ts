import { redis, VERSION } from "../../../lib/store";

export const dynamic = "force-dynamic";

/** Public status check for uptime monitors and directory reviewers. */
export async function GET() {
  let storage: "upstash" | "memory" | "error" = redis ? "upstash" : "memory";
  if (redis) {
    try {
      await redis.ping();
    } catch {
      storage = "error";
    }
  }
  return Response.json(
    {
      status: storage === "error" ? "degraded" : "ok",
      name: "seven-waves",
      version: VERSION,
      transport: "streamable-http",
      endpoint: "/api/mcp",
      tools: 10,
      prompts: 1,
      resources: 2,
      storage,
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
