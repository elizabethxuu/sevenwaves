import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRitual, intensity, ROMAN } from "../../../lib/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = await getRitual(id);
  if (!r?.board) return { title: "Seven Waves" };
  return { title: r.board.title, description: r.board.intention };
}

function Swell() {
  return (
    <svg className="swell" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden>
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M0 ${20 + i * 6} Q 75 ${8 + i * 6} 150 ${20 + i * 6} T 300 ${20 + i * 6} T 450 ${20 + i * 6} T 600 ${20 + i * 6} T 750 ${20 + i * 6} T 900 ${20 + i * 6} T 1050 ${20 + i * 6} T 1200 ${20 + i * 6}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={0.8}
          opacity={1 - i * 0.3}
        />
      ))}
    </svg>
  );
}

export default async function BoardPage({ params }: Props) {
  const { id } = await params;
  const r = await getRitual(id);
  if (!r || !r.board) notFound();
  const b = r.board;

  return (
    <main className="page">
      <p className="eyebrow">
        Seven Waves · {r.name} · {r.year}
        {r.place ? ` · ${r.place}` : ""}
      </p>
      <h1 className="title">{b.title}</h1>
      <p className="intention">{b.intention}</p>
      <Swell />

      <section className="waves">
        {b.waves.map((w) => {
          const level = intensity(r, w.wave);
          const wish = r.wishes.find((x) => x.wave === w.wave);
          return (
            <article key={w.wave} className="wave" style={{ opacity: 0.55 + level * 0.45 }}>
              <div className="numeral">{ROMAN[w.wave]}</div>
              <div>
                <h2 className="headline">{w.headline}</h2>
                {wish && <p className="wish">{wish.text}</p>}
                <div className="words">
                  {w.words.map((word) => (
                    <span key={word}>{word}</span>
                  ))}
                </div>
              </div>
              <div className="side">
                <div className="palette">
                  {w.palette.map((c) => (
                    <span key={c} style={{ background: c }} />
                  ))}
                </div>
                <p className="imagery">{w.imagery}</p>
                <div className="meter" title={`${Math.round(level * 100)}% lived`}>
                  <i style={{ width: `${Math.round(level * 100)}%` }} />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <p className="closing">{b.closing}</p>
      <p className="footer eyebrow">Composed with Claude · Seven Waves MCP</p>
    </main>
  );
}
