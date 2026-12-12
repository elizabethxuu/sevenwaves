import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicRitual, intensity, ROMAN } from "../../../lib/store";
import { Tile } from "../../components/Tile";
import { Pendant } from "../../components/Logo";
import { AskBox } from "../../components/AskBox";
import { Words } from "../../components/Reveal";
import { Tide } from "../../components/Tide";
import { displaySrc } from "../../../lib/photos";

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

  /** Pin shapes, so the board reads like a moodboard rather than a grid. */
  const RATIOS = ["4 / 5", "1 / 1", "3 / 4", "5 / 4", "2 / 3", "4 / 5", "4 / 3"];

  const photoPin = (w: (typeof b.waves)[number], i: number) => {
    const pct = Math.round(intensity(r, w.wave) * 100);
    const wish = r.wishes.find((x) => x.wave === w.wave);
    return (
      <article className="mpin" key={`w${w.wave}`} data-reveal="fade" style={{ ["--delay" as string]: `${100 + i * 60}ms` }}>
        <Tile palette={w.palette} seed={w.wave * 3 + 1} ratio={RATIOS[i % RATIOS.length]} photo={w.photo}>
          <span className="num">{ROMAN[w.wave]}</span>
          {!w.photo && <span className="tile-mark" aria-hidden="true">{ROMAN[w.wave]}</span>}
          {credit(w)}
        </Tile>
        <div className="pin-cap">
          <h3>{clean(w.headline)}</h3>
          {wish && <p className="pin-wish">&ldquo;{clean(wish.text)}&rdquo;</p>}
          <div className="pin-meta">
            <span className="pin-words">{w.words.slice(0, 3).join(" · ")}</span>
            <span className="lived" aria-label={`Lived ${pct}%`}>
              <span className="bar"><i style={{ width: `${pct}%` }} /></span>
            </span>
          </div>
        </div>
      </article>
    );
  };

  const allWords = b.waves.flatMap((w) => w.words.slice(0, 2));
  const notePins = [
    <article className="mpin note-pin" key="intent" data-reveal="fade">
      <span className="tape" aria-hidden="true" />
      <p className="eyebrow">Seven wishes</p>
      <ol className="wish-list">
        {[...r.wishes].sort((x, y) => x.wave - y.wave).map((x) => (
          <li key={x.wave}>
            <span className="wl-num">{ROMAN[x.wave]}</span>
            {clean(x.text)}
          </li>
        ))}
      </ol>
    </article>,
    <article className="mpin words-pin" key="words" data-reveal="fade">
      <p className="eyebrow">Words for the year</p>
      <p className="words-cloud">
        {allWords.map((word, k) => (
          <span key={word + k} className={k % 3 === 0 ? "big" : k % 3 === 1 ? "it" : ""}>{word}</span>
        ))}
      </p>
    </article>,
    <article className="mpin palette-pin" key="palette" data-reveal="fade">
      <div className="swatches" aria-hidden="true">
        {b.waves.map((w) => (
          <span key={w.wave} className="swatch-col">
            {w.palette.slice(0, 3).map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
          </span>
        ))}
      </div>
      <p className="eyebrow">The year in color</p>
    </article>,
  ];

  // Weave the note pins between the photos, then lay them out in balanced columns.
  const pins: { node: ReactNode; h: number }[] = [];
  const ratioH = (q: string) => { const [a, c] = q.split("/").map(Number); return c / a; };
  const noteH = [1.05, 0.78, 0.5];
  b.waves.forEach((w, i) => {
    pins.push({ node: photoPin(w, i), h: ratioH(RATIOS[i % RATIOS.length]) + 0.4 });
    const n = i === 1 ? 0 : i === 3 ? 1 : i === 5 ? 2 : -1;
    if (n >= 0) pins.push({ node: notePins[n], h: noteH[n] });
  });
  const columns = (n: number) => {
    const cols: { items: ReactNode[]; h: number }[] = Array.from({ length: n }, () => ({ items: [], h: 0 }));
    pins.forEach((p) => {
      const c = cols.reduce((a, x) => (x.h < a.h - 0.05 ? x : a), cols[0]);
      c.items.push(p.node);
      c.h += p.h + 0.08;
    });
    return cols;
  };
  const wall = (n: number) => (
    <div className={`mood mood-${n}`}>
      {columns(n).map((c, k) => (
        <div className="mood-col" key={k}>{c.items}</div>
      ))}
    </div>
  );

  // The year, filled with the first wave's photo, and a clock that keeps the board alive all year.
  const fill = b.waves.find((w) => w.photo)?.photo;
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = Date.now();
  const start = Date.UTC(r.year, 0, 1);
  const end = Date.UTC(r.year + 1, 0, 1);
  const DAY = 86_400_000;
  const clock =
    now < start
      ? { label: `Begins in ${Math.ceil((start - now) / DAY)} days`, month: -1 }
      : now < end
        ? { label: `Day ${Math.floor((now - start) / DAY) + 1} of ${Math.round((end - start) / DAY)}`, month: new Date(now).getUTCMonth() }
        : { label: "A year lived", month: 12 };

  return (
    <main>
      <section className="aurora board-hero">
        <div className="center-mark" data-reveal="fade" style={{ marginBottom: 18 }}>
          <Pendant height={84} id="bh" />
        </div>
        <span className="pill" data-reveal="fade" style={{ ["--delay" as string]: "250ms" }}>
          <span className="spark">✦</span> Composed with AI
        </span>
        <h1
          className={fill ? "year photo-year" : "year"}
          data-reveal="fade"
          style={{ ["--delay" as string]: "300ms", ...(fill ? { ["--fill" as string]: `url("${displaySrc(fill)}")` } : {}) }}
        >
          {r.year}
        </h1>
        <div className="year-clock" data-reveal="fade" style={{ ["--delay" as string]: "700ms" }}>
          <span className="clock-label">{clock.label}</span>
          <span className="months" aria-hidden="true">
            {MONTHS.map((m, k) => (
              <span key={m} className={k < clock.month ? "m past" : k === clock.month ? "m now" : "m"}>
                <i />
                <b>{m}</b>
              </span>
            ))}
          </span>
        </div>
        <div className="hero-pinned">
          {r.place && (
            <span className="stamp" data-reveal="fade" style={{ ["--delay" as string]: "1300ms" }}>
              <small>Cast in</small>
              {r.place}
            </span>
          )}
          <p className="intent note" data-reveal style={{ ["--delay" as string]: "800ms", ["--step" as string]: "40ms" }}>
            <span className="tape" aria-hidden="true" />
            <Words text={clean(b.intention)} />
          </p>
          <span className="sticker" data-reveal="fade" style={{ ["--delay" as string]: "1500ms" }}>
            {b.waves.length} wishes
          </span>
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
            <p className="board-sub">{b.waves.length} wishes · {pins.length} pins · fills in as it is lived</p>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--turquoise)" }} />Just cast</span>
            <span><i style={{ background: "var(--coral)" }} />Lived</span>
          </div>
        </div>
        {wall(3)}
        {wall(2)}
        {wall(1)}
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
