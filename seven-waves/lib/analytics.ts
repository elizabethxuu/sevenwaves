import { createHash } from "node:crypto";
import { PostHog } from "posthog-node";

// Product analytics for the MCP tools, sent to PostHog (US).
// Privacy: the distinct_id is a one-way SHA-256 hash of the ritual_id, so
// retention can be measured per ritual without storing the ritual_id, the
// recovery phrase, names, wishes or any other text. Events carry no free text;
// cast_wish sends only the wave number. Without POSTHOG_KEY nothing is sent.

const KEY = process.env.POSTHOG_KEY;
const HOST = process.env.POSTHOG_HOST || "https://us.i.posthog.com";

let client: PostHog | null = null;
function ph(): PostHog | null {
  if (!KEY) return null;
  // Serverless: send each event right away instead of batching.
  client ??= new PostHog(KEY, { host: HOST, flushAt: 1, flushInterval: 0, disableGeoip: true });
  return client;
}

export type ToolEvent =
  | "ritual_started"
  | "wish_cast"
  | "board_composed"
  | "board_shared"
  | "reflection_logged"
  | "wave_checked"
  | "next_tide_requested";

export function ritualHash(ritualId: string): string {
  return createHash("sha256").update(`seven-waves:${ritualId}`).digest("hex");
}

/** Record one tool call. Never throws, so analytics can't break a tool. */
export function track(event: ToolEvent, ritualId: string, properties: { wave?: number } = {}): void {
  try {
    ph()?.capture({
      distinctId: ritualHash(ritualId),
      event,
      properties: { ...properties, source: "mcp", $process_person_profile: false },
    });
  } catch {
    // ignore
  }
}

/** Send anything still queued before the serverless function freezes. */
export async function flushAnalytics(): Promise<void> {
  if (!client) return;
  try {
    await Promise.race([client.flush(), new Promise((r) => setTimeout(r, 2000))]);
  } catch {
    // ignore
  }
}
