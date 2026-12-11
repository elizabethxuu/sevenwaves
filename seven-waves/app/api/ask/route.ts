import { getPublicRitual, waveStatus, ROMAN, type Ritual } from "../../../lib/store";

export const maxDuration = 30;

const STOP = new Set("a an the and or of to in on for my me i is it what which how do did does with about this that are was be have has".split(" "));
const words = (s: string) => s.toLowerCase().match(/[a-z']+/g)?.filter((w) => !STOP.has(w)) ?? [];

/** Answers without a model: finds the wave the question is about, or the quietest/most lived one. */
function localAnswer(r: Ritual, question: string): string {
  const q = question.toLowerCase();
  const status = waveStatus(r).filter((s) => s.wish);
  const board = r.board;
  const head = (n: number) => board?.waves.find((w) => w.wave === n)?.headline ?? `Wave ${ROMAN[n]}`;

  if (/quiet|neglect|stall|behind|forgot|ignor|attention|next/.test(q)) {
    const s = [...status].sort((a, b) => a.reflections - b.reflections || b.daysQuiet - a.daysQuiet)[0];
    const tide = s.openTides.at(-1);
    return `Wave ${ROMAN[s.wave]}, "${head(s.wave)}", is the quietest: ${s.reflections} reflection${s.reflections === 1 ? "" : "s"} so far. Your wish was "${s.wish}". ${tide ? `Your next small step: ${tide}.` : "One small step this week would wake it up."}`;
  }
  if (/lived|progress|most|best|strongest|going well/.test(q)) {
    const s = [...status].sort((a, b) => b.intensity - a.intensity)[0];
    return `Wave ${ROMAN[s.wave]}, "${head(s.wave)}", is the most lived at ${Math.round(s.intensity * 100)}%, with ${s.reflections} reflection${s.reflections === 1 ? "" : "s"}.`;
  }
  if (/color|palette|colour/.test(q) && board) {
    return board.waves.map((w) => `${ROMAN[w.wave]}: ${w.palette.join(", ")}`).join(" · ");
  }

  const qw = words(question);
  let best = { wave: 0, score: 0 };
  for (const w of board?.waves ?? []) {
    const wish = r.wishes.find((x) => x.wave === w.wave)?.text ?? "";
    const hay = new Set(words(`${wish} ${w.headline} ${w.words.join(" ")} ${w.imagery}`));
    const score = qw.filter((x) => hay.has(x) || [...hay].some((h) => h.startsWith(x.slice(0, 4)))).length;
    if (score > best.score) best = { wave: w.wave, score };
  }
  if (best.score > 0 && board) {
    const w = board.waves.find((x) => x.wave === best.wave)!;
    const s = status.find((x) => x.wave === best.wave);
    return `That's Wave ${ROMAN[w.wave]}, "${w.headline}". Your wish: "${s?.wish}". It's ${Math.round((s?.intensity ?? 0.25) * 100)}% lived, held by ${w.words.join(", ")}.`;
  }
  return `This board holds ${status.length} wishes for ${r.year}: ${status.map((s) => `${ROMAN[s.wave]} ${head(s.wave)}`).join(" · ")}. Ask about any of them.`;
}

export async function POST(req: Request) {
  const { board_id, question } = (await req.json().catch(() => ({}))) as { board_id?: string; question?: string };
  if (!board_id || !question) return Response.json({ answer: "Ask a question about this board." }, { status: 400 });
  const r = await getPublicRitual(board_id);
  if (!r) return Response.json({ answer: "This board doesn't exist." }, { status: 404 });

  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    try {
      const context = {
        year: r.year,
        place: r.place,
        intention: r.board?.intention,
        waves: waveStatus(r).map((s) => ({ ...s, headline: r.board?.waves.find((w) => w.wave === s.wave)?.headline })),
        reflections: r.reflections.slice(-20),
      };
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({
          model: process.env.ANTHROPIC_MODEL ?? "claude-haiku-5-5",
          max_tokens: 300,
          system:
            "You answer questions about one person's Seven Waves vision board: seven New Year's wishes and their progress. Answer in two or three warm, concrete sentences, using only the board data. Refer to waves by Roman numeral and headline. No em dashes.",
          messages: [{ role: "user", content: `Board data:\n${JSON.stringify(context)}\n\nQuestion: ${question}` }],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.content?.find((c: { type: string }) => c.type === "text")?.text;
        if (text) return Response.json({ answer: text, source: "claude" });
      }
    } catch {
      // fall through to the local answer
    }
  }
  return Response.json({ answer: localAnswer(r, question), source: "local" });
}
