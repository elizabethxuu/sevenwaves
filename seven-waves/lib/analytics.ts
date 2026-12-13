import { createHash } from "node:crypto";
import { waitUntil } from "@vercel/functions";
import { PostHog } from "posthog-node";

// Product analytics for the MCP tools, sent to PostHog (US).
//
// Privacy: the distinct_id is a one-way SHA-256 hash of the ritual_id, so
// retention can be measured per ritual without storing the ritual_id, the
// recovery phrase, names, wishes or any other text. Events carry no free text;
// cast_wish sends only the wave number.
//
// Serverless: mcp-handler returns a streaming response before the tool runs,
// so the event is captured after the route handler has returned. Each send is
// handed to Vercel's waitUntil, which keeps the function alive after the
// response just long enough to deliver it (capped at 1.5s). Analytics never
// throws into a tool and never delays its answer.

const HOST = "https://us.i.posthog.com";
const SEND_TIMEOUT_MS = 1500;

// One client per warm instance (module scope), not one per request.
let client: PostHog | null = null;
let warned = false;

function ph(): PostHog | null {
  const key = process.env.POSTHOG_KEY;
  if (!key) {
    if (!warned) {
      warned = true;
      console.warn("[analytics] POSTHOG_KEY is not set; MCP tool events are not sent.");
    }
    return null;
  }
  client ??= new PostHog(key, { host: HOST, flushAt: 1, flushInterval: 0, disableGeoip: true });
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

const capped = (p: Promise<unknown>) =>
  Promise.race([p, new Promise((r) => setTimeout(r, SEND_TIMEOUT_MS))]).catch(() => undefined);

/** Record one tool call. Never throws and never blocks the tool. */
export function track(event: ToolEvent, ritualId: string, properties: { wave?: number } = {}): void {
  try {
    const c = ph();
    if (!c) return;
    const sending = c.captureImmediate({
      distinctId: ritualHash(ritualId),
      event,
      properties: { ...properties, source: "mcp", $process_person_profile: false },
    });
    waitUntil(capped(sending));
  } catch {
    // Analytics must never break a tool.
  }
}

/** Kept for callers that want to drain anything queued; bounded, never throws. */
export async function flushAnalytics(): Promise<void> {
  if (!client) return;
  try {
    await capped(client.flush());
  } catch {
    // ignore
  }
}
