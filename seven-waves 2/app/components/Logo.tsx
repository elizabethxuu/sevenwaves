import lines from "../../lib/wavelogo.json";

// Fixed "pyrite" flecks so the stone looks the same on every render.
const FLECKS = Array.from({ length: 70 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  const fx = a - Math.floor(a);
  const fy = b - Math.floor(b);
  const ang = fx * Math.PI * 2;
  const rad = Math.sqrt(fy);
  return { x: 50 + Math.cos(ang) * rad * 34, y: 72 + Math.sin(ang) * rad * 43, r: 0.25 + fx * 0.6, o: 0.3 + fy * 0.6 };
});

/**
 * The Seven Waves pendant: a lapis lazuli stone in a gold bezel, hung from a
 * small bail, with the line-art wave set into it in gold and turquoise.
 */
export function Pendant({ height = 34, id = "sw" }: { height?: number; id?: string }) {
  const paths = lines.small as string[];
  return (
    <svg height={height} width={height * (100 / 124)} viewBox="0 0 100 124" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      <defs>
        <radialGradient id={`${id}-stone`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#3D68E0" />
          <stop offset="45%" stopColor="#1F3A8A" />
          <stop offset="100%" stopColor="#0A1636" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F7E4A6" />
          <stop offset="45%" stopColor="#D4A94C" />
          <stop offset="100%" stopColor="#9C7426" />
        </linearGradient>
        <linearGradient id={`${id}-wave`} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="230" y2="95">
          <stop offset="0" stopColor="#7FE3DF" />
          <stop offset=".55" stopColor="#F4DFA0" />
          <stop offset="1" stopColor="#F2A58E" />
        </linearGradient>
        <radialGradient id={`${id}-shine`} cx="35%" cy="25%" r="40%">
          <stop offset="0%" stopColor="#fff" stopOpacity=".45" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <ellipse cx="50" cy="72" rx="35.5" ry="44.5" />
        </clipPath>
      </defs>
      {/* bail */}
      <ellipse cx="50" cy="11" rx="5" ry="8.5" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="2.6" />
      <circle cx="50" cy="22" r="3.2" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="2.2" />
      {/* bezel + stone */}
      <ellipse cx="50" cy="72" rx="39.5" ry="48.5" fill={`url(#${id}-gold)`} />
      <ellipse cx="50" cy="72" rx="36" ry="45" fill={`url(#${id}-stone)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {FLECKS.map((f, i) => (
          <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#E9C766" opacity={f.o} />
        ))}
        <g transform="translate(19 58) scale(0.26)" fill="none" stroke={`url(#${id}-wave)`} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
          {paths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <ellipse cx="50" cy="72" rx="36" ry="45" fill={`url(#${id}-shine)`} />
      </g>
      <ellipse cx="50" cy="72" rx="36" ry="45" fill="none" stroke="#6B4F16" strokeOpacity=".35" strokeWidth=".8" />
    </svg>
  );
}

export function Logo({ height = 34 }: { height?: number }) {
  return (
    <span className="logo">
      <Pendant height={height} id="logo" />
      <span className="wordmark">Seven Waves</span>
    </span>
  );
}
