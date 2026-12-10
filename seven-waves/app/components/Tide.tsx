/** Fine line-art swells, drawn in the logo's style, for the Connect card background. */
export function Tide() {
  const lines = Array.from({ length: 16 }, (_, i) => {
    const y = 150 + i * 16;
    const amp = 10 + i * 1.6;
    const phase = i * 34;
    let d = `M -40 ${y}`;
    for (let x = -40; x <= 1240; x += 40) {
      const yy = y + Math.sin((x + phase) / 95) * amp + Math.sin((x - phase * 2) / 37) * (amp * 0.18);
      d += ` L ${x} ${yy.toFixed(1)}`;
    }
    return { d, o: 0.3 + (i / 15) * 0.5, w: 1 + i * 0.04 };
  });
  return (
    <svg className="tide" viewBox="0 0 1200 420" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="tide-g" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".55" stopColor="#E8FBF5" />
          <stop offset=".8" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D6F5EC" />
        </linearGradient>
      </defs>
      {lines.map((l, i) => (
        <path key={i} d={l.d} fill="none" stroke="url(#tide-g)" strokeWidth={l.w} opacity={l.o} strokeLinecap="round" />
      ))}
    </svg>
  );
}
