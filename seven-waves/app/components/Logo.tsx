import lines from "../../lib/wavelogo.json";

const VIEW = "12 -4 226 112";
const RATIO = 226 / 112;

/**
 * The Seven Waves mark: a wave that winds into a spiral, drawn as a ribbon of
 * fine lines, turquoise at the curl and coral at the tail. Large sizes use more,
 * finer lines; small sizes use fewer, bolder ones so it stays clear.
 */
export function Mark({ height = 26, id = "sw", detail }: { height?: number; id?: string; detail?: boolean }) {
  const fine = detail ?? height >= 60;
  const paths = (fine ? lines.big : lines.small) as string[];
  return (
    <svg height={height} width={height * RATIO} viewBox={VIEW} aria-hidden="true" style={{ display: "block", flex: "none", overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}-g`} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="230" y2="95">
          <stop offset="0" stopColor="#3FB8B4" />
          <stop offset=".45" stopColor="#86D0C8" />
          <stop offset=".72" stopColor="#F6B8A2" />
          <stop offset="1" stopColor="#F2856D" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id}-g)`} strokeWidth={fine ? 0.55 : 1.9} strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Kept so existing pages keep working: the hero, closing and footer marks are the spiral wave. */
export function Pendant({ height = 34, id = "sw" }: { height?: number; id?: string }) {
  return <Mark height={Math.round(height * 0.85)} id={id} />;
}

export function Logo({ height = 30 }: { height?: number }) {
  return (
    <span className="logo">
      <Mark height={height * 0.95} id="logo" />
      <span className="wordmark">Seven Waves</span>
    </span>
  );
}
