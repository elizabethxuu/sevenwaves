import paths from "../../lib/wavepaths.json";
import type { Photo } from "../../lib/store";
import { displaySrc } from "../../lib/photos";

/** Keep the board light: pull every color toward ivory, dark ones more. */
function soften(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  const t = lum < 0.35 ? 0.6 : lum < 0.6 ? 0.35 : 0.15;
  const ivory = [251, 248, 243];
  const out = rgb.map((v, i) => Math.round(v + (ivory[i] - v) * t));
  return "#" + out.map((v) => v.toString(16).padStart(2, "0")).join("");
}

/**
 * A generative "photo" for a wave: soft light painted from the wave's palette,
 * with long-exposure wave lines and film grain. Each wave gets its own composition.
 */
export function Tile({
  palette,
  seed,
  height,
  ratio,
  photo,
  children,
}: {
  palette: string[];
  seed: number;
  height?: number;
  /** CSS aspect-ratio, used instead of a fixed height (for moodboard pins). */
  ratio?: string;
  photo?: Photo;
  children?: React.ReactNode;
}) {
  const [a, b = a, c = b] = palette.map(soften);
  const r = (n: number) => ((Math.sin(seed * 97.13 + n * 13.7) + 1) / 2) * 100;
  const bg = [
    `radial-gradient(60% 55% at ${r(1)}% ${r(2)}%, ${c}EE, transparent 70%)`,
    `radial-gradient(70% 60% at ${r(3)}% ${r(4)}%, ${b}F2, transparent 72%)`,
    `radial-gradient(90% 80% at ${r(5)}% ${r(6)}%, ${a}, transparent 80%)`,
    `linear-gradient(${Math.round(r(7) * 3.6)}deg, ${a}, ${b})`,
  ].join(",");
  const tilt = -8 + (seed % 5) * 4;
  return (
    <div className={photo ? "tile has-photo" : "tile"} style={ratio ? { aspectRatio: ratio, background: bg } : { height, background: bg }}>
      {photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="tile-photo" src={displaySrc(photo)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      )}
      {photo && <div className="tile-wash" style={{ background: bg }} />}
      <svg className="tile-waves" viewBox="0 0 48 48" preserveAspectRatio="none" style={{ transform: `rotate(${tilt}deg) scale(1.4)` }}>
        {(paths as string[]).map((d, i) => (
          <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={0.35} opacity={0.55 - i * 0.05} />
        ))}
      </svg>
      <div className="tile-glow" />
      <div className="grain" />
      {children}
    </div>
  );
}
