import { createMcpHandler } from "mcp-handler";
import { ResourceTemplate } from "@modelcontextprotocol/server";
import { z } from "zod";
import { displaySrc, findPhoto, ownPhoto, photoById } from "../../../lib/photos";
import { checkinUrl } from "../../../lib/checkin";
import { calendarUrl } from "../../../lib/calendar";
import { track } from "../../../lib/analytics";
import { BOARD_APP_URI, MCP_APP_MIME, boardAppHtml } from "../../../lib/boardApp";
import {
  boardUrl,
  createRitual,
  deleteRitual,
  ensureKeys,
  findByPhrase,
  bump,
  siteUrl,
  intensity,
  newId,
  requireRitual,
  saveRitual,
  waveStatus,
  rateLimited,
  VERSION,
  type Ritual,
  type BoardWave,
} from "../../../lib/store";

const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
const json = (label: string, data: unknown) =>
  text(`${label}\n\n${JSON.stringify(data, null, 2)}`);

const ritualId = z
  .string()
  .min(6)
  .max(40)
  .describe("The private ritual id returned by start_ritual or find_my_ritual. Never share it publicly.");
const ICONS = [{ src: `${siteUrl()}/icon-512.png`, mimeType: "image/png", sizes: ["512x512"] }];

// Structured results that apps can read directly, alongside the text for the model.
const structured = <T extends Record<string, unknown>>(t: string, data: T) => ({
  content: [{ type: "text" as const, text: t }],
  structuredContent: data,
});

const WaveStatusOut = z.object({
  wave: z.number(),
  wish: z.string().nullable(),
  reflections: z.number(),
  lastReflection: z.string().nullable(),
  daysQuiet: z.number(),
  intensity: z.number(),
  state: z.string(),
  openTides: z.array(z.string()),
});
const PhotoOut = z.object({ src: z.string(), credit: z.string(), license: z.string().optional(), own: z.boolean().optional() });
const BoardOut = z.object({
  composed: z.boolean(),
  board_url: z.string(),
  calendar_url: z.string(),
  check_url: z.string(),
  preview_image: z.string(),
  name: z.string(),
  year: z.number(),
  place: z.string().optional(),
  title: z.string().optional(),
  intention: z.string().optional(),
  closing: z.string().optional(),
  waves: z.array(
    z.object({
      wave: z.number(),
      headline: z.string(),
      words: z.array(z.string()),
      palette: z.array(z.string()),
      imagery: z.string(),
      wish: z.string().optional(),
      lived: z.number(),
      photo: PhotoOut.optional(),
    }),
  ),
});
/** Everything the in-chat board and other apps need to draw a board. */
function boardPayload(r: Ritual) {
  const url = boardUrl(r);
  const status = waveStatus(r);
  return {
    composed: Boolean(r.board),
    board_url: url,
    calendar_url: calendarUrl(r),
    check_url: checkinUrl(r),
    preview_image: `${url}/opengraph-image`,
    name: r.name,
    year: r.year,
    ...(r.place ? { place: r.place } : {}),
    ...(r.board
      ? { title: r.board.title, intention: r.board.intention, closing: r.board.closing }
      : {}),
    waves: (r.board?.waves ?? []).map((w) => {
      const wish = r.wishes.find((x) => x.wave === w.wave)?.text;
      const photo = w.photo
        ? { src: displaySrc(w.photo, siteUrl()), credit: w.photo.credit, ...(w.photo.license ? { license: w.photo.license } : {}), ...(w.photo.own ? { own: true } : {}) }
        : undefined;
      return {
        wave: w.wave,
        headline: w.headline,
        words: w.words,
        palette: w.palette,
        imagery: w.imagery,
        ...(wish ? { wish } : {}),
        lived: status.find((s) => s.wave === w.wave)?.intensity ?? 0,
        ...(photo ? { photo } : {}),
      };
    }),
  };
}
const UI_META = { ui: { resourceUri: BOARD_APP_URI }, "ui/resourceUri": BOARD_APP_URI };

/** Find openly licensed photos for waves that don't have one, in parallel. */
async function addPhotos(waves: BoardWave[], searches?: Map<number, string>) {
  await Promise.all(
    waves.map(async (w) => {
      if (w.photo) return;
      const p = await findPhoto(searches?.get(w.wave) || w.imagery || w.headline);
      if (p) w.photo = p;
    }),
  );
}

const RitualOut = z.object({
  ritual_id: z.string(),
  name: z.string(),
  year: z.number(),
  place: z.string().optional(),
  wishes: z.array(z.object({ wave: z.number(), text: z.string(), feeling: z.string().optional(), castAt: z.string() })),
  boardComposed: z.boolean(),
  boardUrl: z.string(),
  reflections: z.number(),
});
const wave = z.number().int().min(1).max(7).describe("Which of the seven waves (1–7).");
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use 6-digit hex, e.g. #F4E9D8");

function summary(r: Ritual) {
  return {
    ritual_id: r.id,
    name: r.name,
    year: r.year,
    place: r.place,
    wishes: [...r.wishes].sort((a, b) => a.wave - b.wave),
    boardComposed: Boolean(r.board),
    boardUrl: boardUrl(r),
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
          "Begin a new Seven Waves ritual for a year. In Brazil on New Year's Eve, people jump seven waves at midnight and make a wish with each. Call this first. It returns a private ritual id used by every other tool, and a recovery phrase. Always tell the person to save the recovery phrase somewhere safe: it is how they get back to their ritual in a new chat.",
        inputSchema: z.object({
          name: z.string().min(1).max(60).describe("Whose ritual this is, e.g. 'Liz'."),
          year: z.number().int().min(2000).max(2100).describe("The year being wished into."),
          place: z.string().max(80).optional().describe("Where the waves were jumped, e.g. 'Copacabana, Rio'."),
        }),
        outputSchema: z.object({ ritual_id: z.string(), recovery_phrase: z.string(), board_url: z.string() }),
        icons: ICONS,
      },
      async ({ name, year, place }) => {
        const { ritual: r, phrase } = await createRitual({ name, year, place });
        track("ritual_started", r.id);
        return structured(
          `A new ritual has begun for ${name}, ${year}.\nritual_id: ${r.id}\nrecovery_phrase: ${phrase}\n\nTell ${name} to save the recovery phrase now. In any future chat, find_my_ritual with this phrase brings the ritual back. Keep the ritual_id private; the board has its own public link.\n\nNext: cast seven wishes with cast_wish (waves 1 to 7), one at a time.`,
          { ritual_id: r.id, recovery_phrase: phrase, board_url: boardUrl(r) },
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
        track("wish_cast", ritual_id, { wave });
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
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
        description:
          "Compose the editorial vision board from the seven wishes. You (the model) do the creative direction: for each wave give a short headline, 3 to 5 evocative words, a palette of 2 to 4 hex colors, one concrete image direction, and a short photo_search of 2 to 4 plain scene words (place plus light, no people or animals) used to find a real, openly licensed mood photo. Keep it restrained and editorial, like a magazine spread, not a poster. If the person shares their own photo link for a wave, pass it as photo_url. Returns a shareable link, a monthly check-in calendar link and the board itself, which supporting apps show inline.",
        _meta: UI_META,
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
                photo_search: z
                  .string()
                  .max(60)
                  .optional()
                  .describe("2 to 4 plain words to find a beautiful mood photo: a scene plus light, no people, no animals, no abstract words. E.g. 'ocean sunrise mist', 'paint brushes window light', 'coastal road golden hour'. Defaults to imagery."),
                photo_url: z.string().url().max(500).optional().describe("The person's own https photo link for this wave, if they gave one."),
                photo_credit: z.string().max(80).optional().describe("Who took the person's photo, if known."),
              }),
            )
            .min(1)
            .max(7),
          closing: z.string().describe("A short closing line for the bottom of the board."),
          photos: z
            .boolean()
            .default(true)
            .describe("Find a real, openly licensed photo for each wave (with credit). Set false for an abstract, palette-only board."),
        }),
        outputSchema: BoardOut,
      },
      async ({ ritual_id, title, intention, waves, closing, photos }) => {
        const searches = new Map<number, string>();
        const r = await requireRitual(ritual_id);
        track("board_composed", ritual_id);
        const firstBoard = !r.board;
        const boardWaves: BoardWave[] = [...waves]
          .sort((a, b) => a.wave - b.wave)
          .map(({ photo_url, photo_credit, photo_search, ...w }) => {
            const own = photo_url ? ownPhoto(photo_url, photo_credit) : null;
            if (photo_search) searches.set(w.wave, photo_search);
            return own ? { ...w, photo: own } : { ...w };
          });
        if (photos) await addPhotos(boardWaves, searches);
        r.board = { title, intention, waves: boardWaves, closing, composedAt: new Date().toISOString(), photos };
        await saveRitual(r);
        await ensureKeys(r);
        if (firstBoard) await bump("boards");
        const found = boardWaves.filter((w) => w.photo).length;
        const data = boardPayload(r);
        return structured(
          `The board is composed${photos ? ` with ${found} of ${boardWaves.length} photos` : ""}.\nBoard: ${data.board_url}\nMonthly wave checks for their calendar: ${data.calendar_url}\n\nOffer the calendar link so the check-ins come to them every month.`,
          data,
        );
      },
    );

    server.registerTool(
      "share_board",
      {
        title: "Share the board",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description:
          "Get the public link, preview image and a monthly wave-check calendar link for a ritual's board, ready to post. Supporting apps also show the board inline. The link uses a public share id, so posting it never exposes the private ritual id.",
        inputSchema: z.object({ ritual_id: ritualId }),
        outputSchema: BoardOut,
        _meta: UI_META,
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        track("board_shared", ritual_id);
        await ensureKeys(r);
        const data = boardPayload(r);
        if (!r.board) return structured("This ritual has no board yet. Call compose_board first.", data);
        return structured(
          `Board: ${data.board_url}\nPreview image: ${data.preview_image}\nMonthly wave checks for their calendar: ${data.calendar_url}\nOne-tap wave check page: ${data.check_url}\n\nAnyone with the board link can view it, but only the ritual_id can change it.`,
          data,
        );
      },
    );

    server.registerTool(
      "get_ritual",
      {
        title: "Read a ritual",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description:
          "Read a ritual: the seven wishes (the person's goals for the year), whether the vision board is composed, its public link and how many reflections have been logged.",
        inputSchema: z.object({ ritual_id: ritualId }),
        outputSchema: RitualOut,
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        const data = summary(r);
        return structured(`Ritual\n\n${JSON.stringify(data, null, 2)}`, data);
      },
    );

    // ─────────────────────────── THE YEAR ───────────────────────────

    server.registerTool(
      "reflect",
      {
        title: "Reflect on a wave",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        description:
          "Log progress on a goal: a moment, win or note against one of the seven wishes. Use it whenever the person mentions something that moves a wish forward. Each reflection makes that wave more vivid on the living vision board.",
        inputSchema: z.object({
          ritual_id: ritualId,
          wave,
          note: z.string().min(1).max(1000).describe("What happened, in the person's words."),
          date: z.string().optional().describe("ISO date if not today, e.g. 2027-03-14."),
        }),
      },
      async ({ ritual_id, wave, note, date }) => {
        const r = await requireRitual(ritual_id);
        track("reflection_logged", ritual_id);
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
          "Monthly goal check-in across all seven waves: which wishes are moving, which are quiet and which are lived. Returns data. Summarize it warmly and honestly for the person, naming the quietest wave.",
        inputSchema: z.object({ ritual_id: ritualId }),
        outputSchema: z.object({ year: z.number(), quietest: z.number().nullable(), waves: z.array(WaveStatusOut) }),
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        track("wave_checked", ritual_id);
        const status = waveStatus(r);
        const quietest = [...status].filter((s) => s.wish).sort((a, b) => b.daysQuiet - a.daysQuiet)[0];
        const data = { year: r.year, quietest: quietest?.wave ?? null, waves: status };
        return structured(`Wave check\n\n${JSON.stringify(data, null, 2)}`, data);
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
        track("next_tide_requested", ritual_id);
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
              imagery: z.string().optional().describe("A new image direction. A new photo is found for it if the board uses photos."),
              photo_url: z.string().url().max(500).optional().describe("The person's own https photo link for this wave."),
              openverse_id: z
                .string()
                .regex(/^[0-9a-f-]{36}$/i)
                .optional()
                .describe("Use one specific openly licensed photo, by its Openverse image id (CC BY, CC BY-SA, CC0 or public domain). Its creator and license are credited on the board."),
            })
            .optional(),
        }),
        outputSchema: BoardOut,
        _meta: UI_META,
      },
      async ({ ritual_id, revise }) => {
        const r = await requireRitual(ritual_id);
        if (!r.board) return structured("Compose the board first with compose_board.", boardPayload(r));
        if (revise) {
          const bw = r.board.waves.find((x) => x.wave === revise.wave);
          if (bw) {
            if (revise.headline) bw.headline = revise.headline;
            if (revise.words) bw.words = revise.words;
            if (revise.imagery) bw.imagery = revise.imagery;
            if (revise.photo_url) {
              const own = ownPhoto(revise.photo_url);
              if (own) bw.photo = own;
            } else if (revise.openverse_id) {
              const picked = await photoById(revise.openverse_id);
              if (picked) bw.photo = picked;
            } else if (revise.imagery && r.board.photos && !bw.photo?.own) {
              bw.photo = undefined;
              await addPhotos([bw]);
            }
          }
          await saveRitual(r);
        }
        const states = waveStatus(r).map((s) => `${s.wave}: ${s.state} (${Math.round(s.intensity * 100)}%)`);
        const rw = revise && r.board?.waves.find((x) => x.wave === revise.wave);
        const photoNote = rw && (revise.imagery || revise.photo_url || revise.openverse_id)
          ? rw.photo
            ? `\nWave ${rw.wave} photo: ${rw.photo.own ? "the person's own photo" : `found (${rw.photo.credit})`}.`
            : `\nWave ${rw.wave} photo: none found for that direction. Try 2 or 3 plainer scene words, or ask for their own photo link.`
          : "";
        return structured(`The board has evolved.${photoNote}\n${states.join("\n")}\n\n${boardUrl(r)}`, boardPayload(r));
      },
    );

    server.registerTool(
      "find_my_ritual",
      {
        title: "Find my ritual",
        annotations: { readOnlyHint: true, openWorldHint: false },
        description:
          "Bring back a person's ritual in a new chat using the recovery phrase they saved when it started (four words and a number, like coral-tide-linen-moon-42). Call this whenever someone asks about their Seven Waves and no ritual_id is in the conversation. Ask them for the phrase; never guess it.",
        inputSchema: z.object({
          recovery_phrase: z.string().min(8).max(80).describe("The recovery phrase, e.g. coral-tide-linen-moon-42."),
        }),
        outputSchema: z.object({ found: z.boolean(), ritual: RitualOut.optional() }),
      },
      async ({ recovery_phrase }) => {
        const r = await findByPhrase(recovery_phrase);
        if (!r)
          return structured(
            "No ritual matches that recovery phrase. Check the spelling with the person, or start a new ritual with start_ritual.",
            { found: false },
          );
        await ensureKeys(r);
        const data = summary(r);
        return structured(`Found ${r.name}'s Seven Waves ${r.year}.\nritual_id: ${r.id}\n\n${JSON.stringify(data, null, 2)}`, {
          found: true,
          ritual: data,
        });
      },
    );

    server.registerTool(
      "recovery_phrase",
      {
        title: "Get a recovery phrase",
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
        description:
          "Create a recovery phrase for a ritual that started before recovery phrases existed, so the person can find it again in any chat. Rituals that already have one keep it; it can't be shown again.",
        inputSchema: z.object({ ritual_id: ritualId }),
        outputSchema: z.object({ created: z.boolean(), recovery_phrase: z.string().optional() }),
      },
      async ({ ritual_id }) => {
        const r = await requireRitual(ritual_id);
        const phrase = await ensureKeys(r, { phrase: true });
        if (!phrase)
          return structured(
            "This ritual already has a recovery phrase. It was shown once when the ritual started and isn't stored, so it can't be shown again.",
            { created: false },
          );
        return structured(`recovery_phrase: ${phrase}\n\nTell the person to save it somewhere safe.`, {
          created: true,
          recovery_phrase: phrase,
        });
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
        await deleteRitual(r);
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

    // The in-chat board (MCP Apps). Hosts that support it render this next to share_board,
    // compose_board and evolve_board. Scripts, fonts and photo thumbnails come from two origins.
    server.registerResource(
      "board-app",
      BOARD_APP_URI,
      { title: "Seven Waves board", description: "Interactive vision board shown inline in the chat.", mimeType: MCP_APP_MIME },
      async () => ({
        contents: [
          {
            uri: BOARD_APP_URI,
            mimeType: MCP_APP_MIME,
            text: boardAppHtml(siteUrl()),
            _meta: {
              ui: {
                csp: { resourceDomains: [siteUrl()], connectDomains: [] },
                prefersBorder: false,
              },
            },
          },
        ],
      }),
    );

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
              text: JSON.stringify({ url: boardUrl(r), board: r.board ?? null, status: waveStatus(r) }, null, 2),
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
    serverInfo: {
      name: "seven-waves",
      title: "Seven Waves",
      version: VERSION,
      websiteUrl: siteUrl(),
      icons: ICONS,
    } as { name: string; version: string },
    instructions:
      "Seven Waves turns seven New Year's wishes into a living vision board. For a new ritual, call start_ritual, then cast_wish once per wave (1 to 7) using the person's exact words, then compose_board and share_board. Later in the year, use reflect to log moments, wave_check for a monthly check-in, next_tide to suggest one small step for a quiet wave, evolve_board to refresh the board, and delete_ritual only when the person asks to delete their data. Boards are public to anyone with the link, so never put private details in a wish. The ritual_id is private: never post it, and share the board_url instead. If someone returns without a ritual_id in the conversation, ask for their recovery phrase and call find_my_ritual. After sharing a board, offer the calendar_url so monthly wave checks land in their calendar. Avoid em dashes in titles and headlines.",
  },
);

async function guarded(req: Request) {
  if (await rateLimited(req)) {
    return Response.json(
      { jsonrpc: "2.0", id: null, error: { code: -32000, message: "Too many requests. Please wait a minute and try again." } },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }
  const body = await req
    .clone()
    .json()
    .catch(() => undefined);
  logRequest(req, body);
  // subscriptions/listen opens a stream for list-changed notifications and the
  // SDK keeps it open until the client leaves. On a serverless function that
  // always ends in the 30s timeout, after which the client reconnects. This
  // server's tools, prompts and resources never change at runtime, so it has
  // nothing to push: answer right away that listening isn't offered.
  const listen = !Array.isArray(body) && (body as { method?: string } | undefined)?.method === "subscriptions/listen";
  if (listen) {
    return Response.json({
      jsonrpc: "2.0",
      id: (body as { id?: string | number }).id ?? null,
      error: { code: -32601, message: "Method not found: this server sends no list-changed notifications" },
    });
  }
  // Events are delivered with waitUntil (see lib/analytics.ts), so the
  // response is never held up by analytics.
  return handler(req);
}

// One line per request with metadata only (JSON-RPC method, tool name and the
// client's name), never arguments, to trace requests that run to the 30s limit.
function logRequest(req: Request, body: unknown) {
  if (body === undefined) {
    console.log("[mcp] non-JSON body");
    return;
  }
  const msgs = (Array.isArray(body) ? body : [body]) as Array<{ method?: string; params?: { name?: string; clientInfo?: { name?: string } } }>;
  const desc = msgs
    .map((m) => [m?.method ?? "response", m?.method === "tools/call" ? m.params?.name : m?.params?.clientInfo?.name].filter(Boolean).join(":"))
    .join(",");
  const ua = (req.headers.get("user-agent") ?? "-").slice(0, 60);
  console.log(`[mcp] ${desc} ua=${ua}`);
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
