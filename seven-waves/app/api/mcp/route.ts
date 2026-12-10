import { createMcpHandler } from "mcp-handler";
import { ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import {
  boardUrl,
  createRitual,
  deleteRitual,
  intensity,
  newId,
  requireRitual,
  saveRitual,
  waveStatus,
  rateLimited,
  VERSION,
  type Ritual,
} from "../../../lib/store";

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const json = (label: string, data: unknown) =>
  text(`${label}\n\n${JSON.stringify(data, null, 2)}`);

const ritualId = z.string().min(6).max(40).describe("The ritual id returned by start_ritual.");
const wave = z.number().int().min(1).max(7).describe("Which of the seven waves (1–7).");
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use 6-digit hex, e.g. #F4E9D8");

function summary(r: Ritual) {
  return {
    id: r.id,
    name: r.name,
    year: r.year,
    place: r.place,
    wishes: r.wishes.sort((a, b) => a.wave - b.wave),
    boardComposed: Boolean(r.board),
    boardUrl: boardUrl(r.id),
    reflections: r.reflections.length,
  };
}

const handler = createMcpHandler(
  (server) => {
    // ─────────────────────────── THE RITUAL ───────────────────────────

    server.registerTool(
      "start_ritual",
      {
        title: "Start a Seven Waves ritual",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        description:
          "Begin a new Seven Waves ritual for a year. In Brazil on New Year's Eve, people jump seven waves at midnight and make a wish with each. Call this first; it returns a ritual id used by every other tool.",
        inputSchema: z.object({
          name: z.string().min(1).max(60).describe("Whose ritual this is, e.g. 'Liz'."),
          year: z.number().int().min(2000).max(2100).describe("The year being wished into."),
          place: z.string().max(80).optional().describe("Where the waves were jumped, e.g. 'Copacabana, Rio'."),
        }),
      },
      async ({ name, year, place }) => {
        const r = await createRitual({ name, year, place });
        return text(
          `A new ritual has begun for ${name}, ${year}.\nritual_id: ${r.id}\n\nNext: cast seven wishes with cast_wish (waves 1–7), one at a time.`,
        );
      },
    );

    server.registerTool(
      "cast_wish",
      {
        title: "Cast a wish",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        description:
          "Record the wish made on one of the seven waves. Casting a wave that already has a wish replaces it. Keep the person's own words.",
        inputSchema: z.object({
          ritual_id: ritualId,
          wave,
          wish: z.string().min(1).max(280).describe("The wish, in the person's own words."),
          feeling: z.string().max(140).optional().describe("How they want it to feel when it comes true."),
        }),
      },
      async ({ ritual_id, wave, wish, feeling }) => {
        const r = await requireRitual(ritual_id);
        r.wishes = r.wishes.filter((w) => w.wave !== wave);
        r.wishes.push({ wave, text: wish, feeling, castAt: new Date().toISOString() });
        await saveRitual(r);
        const remaining = [1, 2, 3, 4, 5, 6, 7].filter((n) => !r.wishes.some((w) => w.wave === n));
        return text(
          `Wave ${wave} cast: "${wish}"` +
            (remaining.length
              ? `\nWaves still to jump: ${remaining.join(", ")}.`
              : `\nAll seven waves are cast. Compose the board with compose_board.`),
        );
      },
    );

    server.registerTool(
      "compose_board",
      {
        title: "Compose the vision board",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        description:
          "Compose the editorial vision board from the seven wishes. You (the model) do the creative direction: for each wave give a short headline, 3–5 evocative words, a palette of 2–4 hex colors, and one image direction. Keep it restrained and editorial, like a magazine spread, not a poster. Returns a shareable link.",
        inputSchema: z.object({
          ritual_id: ritualId,
          title: z.string().describe("Board title, e.g. 'Seven Waves 2027'. Avoid em dashes."),
          intention: z.string().describe("One sentence that holds the whole year."),
          waves: z
            .array(
              z.object({
                wave,
                headline: z.string().describe("2–6 words."),
                words: z.array(z.string()).min(1).max(6),
                palette: z.array(hex).min(1).max(4),
                imagery: z.string().describe("One concrete image direction, e.g. 'salt light on a white sail'."),
              }),
            )
            .min(1)
            .max(7),
          closing: z.string().describe("A short closing line for the bottom of the board."),
        }),
      },
      async ({ ritual_id, title, intention, waves, closing }) => {
        const r = await requireRitual(ritual_id);
        r.board = {
          title,
          intention,
          waves: [...waves].sort((a, b) => a.wave - b.wave),
          closing,
          composedAt: new Date().toISOString(),
        };
        await saveRitual(r);
        return text(`The board is composed.\n${boardUrl(r.id)}`);
      },
    );

    server.registerTool(
      "share_board",
      {
        title: "Share the board",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description: "Get the public link and preview image for a ritual's board, ready to post.",
        inputSchema: z.object({ ritual_id: ritualId }),
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        if (!r.board) return text("This ritual has no board yet. Call compose_board first.");
        const url = boardUrl(r.id);
        return text(`Board: ${url}\nPreview image: ${url}/opengraph-image\n\nAnyone with the link can view it.`);
      },
    );

    server.registerTool(
      "get_ritual",
      {
        title: "Read a ritual",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description: "Read a ritual: its wishes, whether a board exists, and reflection count.",
        inputSchema: z.object({ ritual_id: ritualId }),
      },
      async ({ ritual_id }) => json("Ritual", summary(await requireRitual(ritual_id))),
    );

    // ─────────────────────────── THE YEAR ───────────────────────────

    server.registerTool(
      "reflect",
      {
        title: "Reflect on a wave",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        description:
          "Log a moment, win, or note against one of the seven wishes. Each reflection makes that wave more vivid on the living board.",
        inputSchema: z.object({
          ritual_id: ritualId,
          wave,
          note: z.string().min(1).max(1000).describe("What happened, in the person's words."),
          date: z.string().optional().describe("ISO date if not today, e.g. 2027-03-14."),
        }),
      },
      async ({ ritual_id, wave, note, date }) => {
        const r = await requireRitual(ritual_id);
        const at = date ? new Date(date).toISOString() : new Date().toISOString();
        r.reflections.push({ id: newId(), wave, note, at });
        await saveRitual(r);
        const level = intensity(r, wave);
        return text(
          `Reflection saved on wave ${wave}. That wave is now ${Math.round(level * 100)}% lived on the board.`,
        );
      },
    );

    server.registerTool(
      "wave_check",
      {
        title: "Monthly wave check",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description:
          "A check-in across all seven waves: which wishes are moving, which are quiet, and which are lived. Returns data — summarize it warmly and honestly for the person, naming the quietest wave.",
        inputSchema: z.object({ ritual_id: ritualId }),
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        const status = waveStatus(r);
        const quietest = [...status].filter((s) => s.wish).sort((a, b) => b.daysQuiet - a.daysQuiet)[0];
        return json("Wave check", { year: r.year, quietest: quietest?.wave ?? null, waves: status });
      },
    );

    server.registerTool(
      "next_tide",
      {
        title: "Next tide",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        description:
          "Find the wave that most needs attention and, optionally, commit one small action for it this week. Call once without `action` to see the stalled wave and its context; suggest one small, concrete step; then call again with `action` once the person agrees.",
        inputSchema: z.object({
          ritual_id: ritualId,
          wave: wave.optional().describe("Target a specific wave; defaults to the quietest."),
          action: z.string().max(280).optional().describe("The small action the person commits to."),
        }),
      },
      async ({ ritual_id, wave: w, action }) => {
        const r = await requireRitual(ritual_id);
        const status = waveStatus(r).filter((s) => s.wish);
        const target =
          (w && status.find((s) => s.wave === w)) ||
          [...status].sort((a, b) => b.daysQuiet - a.daysQuiet || a.reflections - b.reflections)[0];
        if (!target) return text("No wishes cast yet.");
        if (!action) {
          return json("The wave that needs you most", {
            ...target,
            recentReflections: r.reflections.filter((x) => x.wave === target.wave).slice(-3),
          });
        }
        r.tides.push({ id: newId(), wave: target.wave, action, at: new Date().toISOString() });
        await saveRitual(r);
        return text(`Tide set for wave ${target.wave}: ${action}`);
      },
    );

    server.registerTool(
      "evolve_board",
      {
        title: "Evolve the board",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        description:
          "Refresh the living board. Lived wishes render solid; untouched ones stay faint. Optionally rewrite one wave's headline or words to reflect how the wish has changed.",
        inputSchema: z.object({
          ritual_id: ritualId,
          revise: z
            .object({
              wave,
              headline: z.string().optional(),
              words: z.array(z.string()).max(6).optional(),
              imagery: z.string().optional(),
            })
            .optional(),
        }),
      },
      async ({ ritual_id, revise }) => {
        const r = await requireRitual(ritual_id);
        if (!r.board) return text("Compose the board first with compose_board.");
        if (revise) {
          const bw = r.board.waves.find((x) => x.wave === revise.wave);
          if (bw) {
            if (revise.headline) bw.headline = revise.headline;
            if (revise.words) bw.words = revise.words;
            if (revise.imagery) bw.imagery = revise.imagery;
          }
          await saveRitual(r);
        }
        const states = waveStatus(r).map((s) => `${s.wave}: ${s.state} (${Math.round(s.intensity * 100)}%)`);
        return text(`The board has evolved.\n${states.join("\n")}\n\n${boardUrl(r.id)}`);
      },
    );

    server.registerTool(
      "delete_ritual",
      {
        title: "Delete a ritual",
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
        description:
          "Permanently delete a ritual: its wishes, board, reflections and tides. The board link stops working. This cannot be undone, so only call it when the person clearly asks to delete their Seven Waves, and confirm with them first.",
        inputSchema: z.object({
          ritual_id: ritualId,
          confirm: z.literal("delete").describe('Must be the word "delete", after the person has confirmed.'),
        }),
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        await deleteRitual(r.id);
        return text(`Deleted ${r.name}'s Seven Waves ${r.year}. The wishes, board and reflections are gone, and the board link no longer works.`);
      },
    );

    // ─────────────────────────── PROMPT ───────────────────────────

    server.registerPrompt(
      "seven_waves_ritual",
      {
        title: "Seven Waves: New Year's ritual",
        description: "A guided New Year's ritual: seven waves, seven wishes, one vision board.",
        argsSchema: z.object({
          name: z.string().describe("Your name."),
          year: z.string().describe("The year you're wishing into, e.g. 2027."),
          place: z.string().optional().describe("Where you are, e.g. Rio de Janeiro."),
        }),
      },
      ({ name, year, place }) => ({
        messages: [
          {
            role: "user" as const,
            content: {
              type: "text" as const,
              text: [
                `Guide me through Seven Waves for ${year}. My name is ${name}${place ? ` and I'm in ${place}` : ""}.`,
                "In Brazil on New Year's Eve, people wear white, walk into the ocean at midnight and jump seven waves, making a wish with each one.",
                "1. Call start_ritual.",
                "2. Ask me for my wishes one wave at a time. Keep each question short and unhurried. After each, call cast_wish with my exact words.",
                "3. When all seven are cast, call compose_board. Make it editorial and restrained: short headlines, a few precise words, a quiet palette, one concrete image per wave.",
                "4. Call share_board and give me the link.",
              ].join("\n"),
            },
          },
        ],
      }),
    );

    // ─────────────────────────── RESOURCES ───────────────────────────

    server.registerResource(
      "board",
      new ResourceTemplate("board://{ritual_id}", { list: undefined }),
      { title: "Vision board", description: "The composed board for a ritual, as JSON.", mimeType: "application/json" },
      async (uri, { ritual_id }) => {
        const r = await requireRitual(String(ritual_id));
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify({ url: boardUrl(r.id), board: r.board ?? null, status: waveStatus(r) }, null, 2),
            },
          ],
        };
      },
    );

    server.registerResource(
      "wishes",
      new ResourceTemplate("wishes://{ritual_id}", { list: undefined }),
      { title: "Seven wishes", description: "The seven wishes, so they stay in context all year.", mimeType: "text/plain" },
      async (uri, { ritual_id }) => {
        const r = await requireRitual(String(ritual_id));
        const lines = [...r.wishes]
          .sort((a, b) => a.wave - b.wave)
          .map((w) => `Wave ${w.wave}: ${w.text}${w.feeling ? ` (feels like: ${w.feeling})` : ""}`);
        return {
          contents: [{ uri: uri.href, mimeType: "text/plain", text: `${r.name}'s Seven Waves, ${r.year}\n\n${lines.join("\n")}` }],
        };
      },
    );
  },
  {
    serverInfo: { name: "seven-waves", version: VERSION },
    instructions:
      "Seven Waves turns seven New Year's wishes into a living vision board. For a new ritual, call start_ritual, then cast_wish once per wave (1 to 7) using the person's exact words, then compose_board and share_board. Later in the year, use reflect to log moments, wave_check for a monthly check-in, next_tide to suggest one small step for a quiet wave, evolve_board to refresh the board, and delete_ritual only when the person asks to delete their data. Boards are public to anyone with the link, so never put private details in a wish. Avoid em dashes in titles and headlines.",
  },
);

async function guarded(req: Request) {
  if (await rateLimited(req)) {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32000, message: "Too many requests. Please wait a minute and try again." } },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }
  return handler(req);
}

// A browser visiting the server address gets the setup page instead of a
// connection that hangs. MCP clients talk to this endpoint over POST; the
// optional standalone GET stream isn't used, so it answers 405 right away
// (allowed by the Streamable HTTP spec) instead of timing out.
async function get(req: Request) {
  const accept = req.headers.get("accept") ?? "";
  if (accept.includes("text/html")) {
    return Response.redirect(new URL("/docs", req.url), 307);
  }
  return new Response(
    JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed. Send MCP requests with POST." } }),
    { status: 405, headers: { Allow: "POST, DELETE", "Content-Type": "application/json" } },
  );
}

export { get as GET, guarded as POST, guarded as DELETE };
export const maxDuration = 30;
