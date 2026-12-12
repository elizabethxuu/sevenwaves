import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { boardUrl, getPublicRitual, intensity, ROMAN } from "../../../../lib/store";
import { calendarUrl } from "../../../../lib/calendar";
import { checkinPrompt } from "../../../../lib/checkin";
import { Tile } from "../../../components/Tile";
import { CopyPrompt } from "../../../components/CopyPrompt";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const clean = (s: string) => s.replace(/\s*[—–]\s*/g, " ").replace(/\s+/g, " ").trim();
const MONTH = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" });

export const metadata: Metadata = { title: "Wave check · Seven Waves", robots: { index: false, follow: false } };

/** The page a monthly calendar reminder opens: one tap into the check-in. */
export default async function CheckPage({ params }: Props) {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r || !r.board) notFound();
  const waves = [...r.board.waves].sort((a, b) => intensity(r, a.wave) - intensity(r, b.wave) || a.wave - b.wave);
  // When every wave is equally lived, feature one per month instead of always Wave I.
  const allEqual = waves.every((w) => intensity(r, w.wave) === intensity(r, waves[0].wave));
  const quiet = allEqual ? r.board.waves[new Date().getUTCMonth() % r.board.waves.length] : waves[0];
  const prompt = checkinPrompt(r);
  const web = `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const app = `claude://claude.ai/new?q=${encodeURIComponent(prompt)}`;
  const month = MONTH.format(new Date());

  return (
    <main className="check">
      <section className="wrap check-wrap">
        <p className="year-kicker">Seven Waves · {r.year}</p>
        <h1 className="check-title">Your {month} wave check</h1>
        <p className="check-sub">Two minutes with your year. Your AI asks how each wave is going and logs it on your board.</p>

        <div className="check-quiet">
          <Tile palette={quiet.palette} seed={quiet.wave * 3 + 1} ratio="5 / 4" photo={quiet.photo}>
            <span className="num">{ROMAN[quiet.wave]}</span>
          </Tile>
          <div>
            <p className="eyebrow">{allEqual ? "This month\u2019s wave" : "The quietest wave"}</p>
            <h2>{clean(quiet.headline)}</h2>
            <p className="check-wish">&ldquo;{clean(r.wishes.find((w) => w.wave === quiet.wave)?.text ?? "")}&rdquo;</p>
          </div>
        </div>

        <div className="check-actions">
          <a className="btn btn-solid" href={web}>Start in Claude</a>
          <a className="btn btn-glass" href={app}>Open the Claude app</a>
        </div>
        <CopyPrompt text={prompt} />
        <p className="check-note">
          Using another AI? Copy the words above into any chat with Seven Waves connected. If it asks, give your recovery phrase.
        </p>

        <ol className="check-waves">
          {r.board.waves.map((w) => (
            <li key={w.wave}>
              <span className="wl-num">{ROMAN[w.wave]}</span>
              <span className="cw-name">{clean(w.headline)}</span>
              <span className="bar"><i style={{ width: `${Math.round(intensity(r, w.wave) * 100)}%` }} /></span>
            </li>
          ))}
        </ol>
        <p className="check-links">
          <a href={boardUrl(r)}>See your board</a> · <a href={calendarUrl(r)}>Monthly reminders</a>
        </p>
      </section>
    </main>
  );
}
