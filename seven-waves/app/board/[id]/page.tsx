import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicRitual, intensity, ROMAN } from "../../../lib/store";
import { Tile } from "../../components/Tile";
import { Pendant } from "../../components/Logo";
import { AskBox } from "../../components/AskBox";
import { Words } from "../../components/Reveal";
import { Tide } from "../../components/Tide";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

const clean = (s: string) => s.replace(/\s*[—–]\s*/g, " ").replace(/\s+/g, " ").trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r?.board) return { title: "Seven Waves", robots: { index: false, follow: false } };
  const title = `Seven Waves ${r.year}`;
  const description = clean(r.board.intention);
  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: `/board/${id}` },
    openGraph: { title, description, url: `/board/${id}` },
    twitter: { title, description },
  };
}

export default async function BoardPage({ params }: Props) {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r || !r.board) notFound();
  const b = r.board;

  const credit = (w: (typeof b.waves)[number]) =>
    w.photo ? (
      <span className="photo-credit">
        Photo{" "}
        {w.photo.creditUrl ? (
          <a href={w.photo.creditUrl} target="_blank" rel="noopener noreferrer nofollow">{w.photo.credit}</a>
        ) : (
          w.photo.credit
        )}
        {w.photo.license && (
          <>
            {" · "}
            {w.photo.licenseUrl ? (
              <a href={w.photo.licenseUrl} target="_blank" rel="noopener noreferrer nofollow">{w.photo.license}</a>
            ) : (
              w.photo.license
            )}
          </>
        )}
      </span>
    ) : null;

  const cards = b.waves.map((w, i) => {
    const level = intensity(r, w.wave);
    const pct = Math.round(level * 100);
    const wish = r.wishes.find((x) => x.wave === w.wave);
    return (
      <article className={i === 0 ? "wave-card feature" : i === b.waves.length - 1 && (b.waves.length - 1) % 3 === 1 ? "wave-card wide" : "wave-card"} key={w.wave} data-reveal="fade" style={{ ["--delay" as string]: `${120 + i * 70}ms` }}>
        <Tile palette={w.palette} seed={w.wave * 3 + 1} height={i === 0 ? 460 : 300} photo={w.photo}>
          <span className="num">{ROMAN[w.wave]}</span>
          {credit(w)}
          {!w.photo && <span className="tile-mark" aria-hidden="true">{ROMAN[w.wave]}</span>}
        </Tile>
        <div className="wave-body">
          <p className="eyebrow">Wave {ROMAN[w.wave]}</p>
          <h3>{clean(w.headline)}</h3>
          {wish && <p className="wave-wish">&ldquo;{clean(wish.text)}&rdquo;</p>}
          <div className="tags">
            {w.words.map((word) => (
              <span className="tag" key={word}>{word}</span>
            ))}
          </div>
          <div className="wave-foot">
            <span className="dots" aria-label="Palette">
              {w.palette.map((c) => (
                <i key={c} style={{ background: c }} title={c.toUpperCase()} />
              ))}
            </span>
            <span className="lived" aria-label={`Lived ${pct}%`}>
              <span className="bar"><i style={{ width: `${pct}%` }} /></span>
              {pct}% lived
            </span>
          </div>
        </div>
      </article>
    );
  });

  return (
    <main>
      <section className="aurora board-hero">
        <div className="center-mark" data-reveal="fade" style={{ marginBottom: 18 }}>
          <Pendant height={84} id="bh" />
        </div>
        <span className="pill" data-reveal="fade" style={{ ["--delay" as string]: "250ms" }}>
          <span className="spark">✦</span> Composed with AI
        </span>
        <h1 className="year" data-reveal style={{ ["--delay" as string]: "400ms" }}>
          <Words text={String(r.year)} />
        </h1>
        <p className="intent" data-reveal style={{ ["--delay" as string]: "800ms", ["--step" as string]: "40ms" }}>
          <Words text={clean(b.intention)} />
        </p>
        <div className="pills" data-reveal="fade" style={{ ["--delay" as string]: "1600ms" }}>
          <span className="pill">Seven Waves</span>
          {r.place && <span className="pill">{r.place}</span>}
          <span className="pill">{b.waves.length} wishes</span>
        </div>
        <div className="strip" data-reveal="fade" style={{ ["--delay" as string]: "1900ms" }} aria-hidden="true">
          {b.waves.map((w) => (
            <Tile key={w.wave} palette={w.palette} seed={w.wave * 3 + 1} height={150} photo={w.photo}>
              <span className="num small">{ROMAN[w.wave]}</span>
            </Tile>
          ))}
        </div>
      </section>

      <div className="wrap">
        <div className="board-bar">
          <div>
            <h2 data-reveal><Words text="The board" /></h2>
            <p className="board-sub">Seven wishes{r.place ? `, cast in ${clean(r.place)}` : ""}. Each one fills in as it is lived.</p>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--turquoise)" }} />Just cast</span>
            <span><i style={{ background: "var(--coral)" }} />Lived</span>
          </div>
        </div>
        <div className="waves">{cards}</div>
      </div>

      <section className="wrap" style={{ paddingTop: 80 }}>
        <div className="sunset ask-section">
          <p className="eyebrow">✦ Ask this board</p>
          <h2 data-reveal>
            <Words text="Ask about" /> <em><Words text="your year." start={2} /></em>
          </h2>
          <AskBox
            mode="board"
            boardId={id}
            placeholder="Which wish needs me most?"
            suggestions={["Which wave is quietest?", "What's most lived so far?", "Tell me about the trip"]}
          />
        </div>
      </section>

      <section className="wrap closing-wrap">
       <div className="tide-card closing">
        <Tide />
        <div className="center-mark">
          <Pendant height={64} id="close" />
        </div>
        <p data-reveal style={{ ["--step" as string]: "60ms" }}>
          <Words text={clean(b.closing)} />
        </p>
        <a className="pill calendar-pill" href={`/board/${id}/calendar.ics`}>
          <span className="spark">✦</span> Add monthly wave checks to your calendar
        </a>
       </div>
      </section>
    </main>
  );
}
