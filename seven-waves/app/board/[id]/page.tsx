import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicRitual, intensity, ROMAN } from "../../../lib/store";
import { Tile } from "../../components/Tile";
import { Pendant } from "../../components/Logo";
import { AskBox } from "../../components/AskBox";
import { Words } from "../../components/Reveal";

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

const HEIGHTS = [340, 260, 420, 300, 380, 280, 360];

export default async function BoardPage({ params }: Props) {
  const { id } = await params;
  const r = await getPublicRitual(id);
  if (!r || !r.board) notFound();
  const b = r.board;
  const allWords = b.waves.flatMap((w) => w.words);

  const pins: React.ReactNode[] = [];
  b.waves.forEach((w, i) => {
    const level = intensity(r, w.wave);
    const wish = r.wishes.find((x) => x.wave === w.wave);
    pins.push(
      <div className="pin bare" key={`t${w.wave}`}>
        <Tile palette={w.palette} seed={w.wave * 3 + 1} height={HEIGHTS[i % HEIGHTS.length]} photo={w.photo}>
          <span className="num">{ROMAN[w.wave]}</span>
          <span className="ai">{w.photo ? "✦ Photo" : "✦ AI"}</span>
          <p className="caption">
            {clean(w.imagery)}
            {w.photo && (
              <span className="credit">
                Photo:{" "}
                {w.photo.creditUrl ? (
                  <a href={w.photo.creditUrl} target="_blank" rel="noopener noreferrer nofollow">
                    {w.photo.credit}
                  </a>
                ) : (
                  w.photo.credit
                )}
                {w.photo.license && (
                  <>
                    {" · "}
                    {w.photo.licenseUrl ? (
                      <a href={w.photo.licenseUrl} target="_blank" rel="noopener noreferrer nofollow">
                        {w.photo.license}
                      </a>
                    ) : (
                      w.photo.license
                    )}
                  </>
                )}
              </span>
            )}
          </p>
        </Tile>
      </div>,
    );
    pins.push(
      <article className="pin" key={`b${w.wave}`} style={{ opacity: 0.7 + level * 0.3 }}>
        <div className="pin-body">
          <p className="eyebrow">Wave {ROMAN[w.wave]}</p>
          <h3>{clean(w.headline)}</h3>
          {wish && <p className="wish">&ldquo;{clean(wish.text)}&rdquo;</p>}
          <div className="tags">
            {w.words.map((word) => (
              <span className="tag" key={word}>{word}</span>
            ))}
          </div>
          <div className="meter">
            <span>Lived</span>
            <span className="bar"><i style={{ width: `${Math.round(level * 100)}%` }} /></span>
            <span>{Math.round(level * 100)}%</span>
          </div>
        </div>
      </article>,
    );
    if (i % 2 === 0) {
      pins.push(
        <div className="pin" key={`p${w.wave}`}>
          <div className="swatches">
            {w.palette.map((c) => (
              <div key={c} style={{ background: c }}>{c.toUpperCase()}</div>
            ))}
          </div>
          <div className="pin-foot">
            <span>Palette · Wave {ROMAN[w.wave]}</span>
            <span>✦</span>
          </div>
        </div>,
      );
    }
    if (i === 2) {
      pins.push(
        <div className="pin bare" key="words">
          <div className="quote aurora">{allWords.slice(0, 12).join(" · ")}</div>
        </div>,
      );
    }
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
      </section>

      <div className="wrap">
        <div className="board-bar">
          <h2 data-reveal><Words text="The board" /></h2>
          <div className="legend">
            <span><i style={{ background: "var(--turquoise)" }} />Just cast</span>
            <span><i style={{ background: "var(--coral)" }} />Lived</span>
          </div>
        </div>
        <div className="masonry" data-reveal="fade" style={{ ["--delay" as string]: "200ms" }}>{pins}</div>
      </div>

      <section className="wrap" style={{ paddingTop: 80 }}>
        <div className="aurora ask-section">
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

      <section className="aurora closing">
        <div className="center-mark">
          <Pendant height={64} id="close" />
        </div>
        <p data-reveal style={{ ["--step" as string]: "60ms" }}>
          <Words text={clean(b.closing)} />
        </p>
        <a className="pill calendar-pill" href={`/board/${id}/calendar.ics`}>
          <span className="spark">✦</span> Add monthly wave checks to your calendar
        </a>
      </section>
    </main>
  );
}
