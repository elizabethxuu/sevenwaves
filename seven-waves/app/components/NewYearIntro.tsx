"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A short New Year's opening: 3, 2, 1, fireworks, the year, then the board.
 * A short New Year's opening, skips on click, and never runs with reduced motion.
 */
export function NewYearIntro({ year, id }: { year: number; id: string }) {
  const [show, setShow] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const key = `sw-intro-${id}`;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try { seen = sessionStorage.getItem(key) === "1"; sessionStorage.setItem(key, "1"); } catch {}
    if (reduced || seen) return;
    setShow(true);
  }, [id]);

  useEffect(() => {
    if (!show) return;
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = () => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; };
    size();
    window.addEventListener("resize", size);
    // Seeded, so every opening looks composed rather than random.
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    type Burst = { at: number; x: number; y: number; kind: "peony" | "ring" | "willow" | "crackle"; c1: string; c2: string; size: number; sparks: { a: number; v: number; tw: number }[] };
    const plan: Omit<Burst, "sparks">[] = [
      { at: 1.55, x: 0.26, y: 0.34, kind: "peony", c1: "#f2856d", c2: "#f6c9b6", size: 1 },
      { at: 2.0, x: 0.74, y: 0.28, kind: "ring", c1: "#2fb3ab", c2: "#e9a73c", size: 1.05 },
      { at: 2.45, x: 0.5, y: 0.17, kind: "willow", c1: "#e9a73c", c2: "#f3cf7a", size: 1.25 },
      { at: 2.9, x: 0.17, y: 0.22, kind: "ring", c1: "#e8798f", c2: "#4fc3bd", size: 0.9 },
      { at: 3.25, x: 0.83, y: 0.45, kind: "peony", c1: "#2fb3ab", c2: "#bfeae6", size: 0.95 },
      { at: 3.6, x: 0.36, y: 0.16, kind: "crackle", c1: "#f0a14a", c2: "#fff2c9", size: 0.85 },
      { at: 3.75, x: 0.66, y: 0.14, kind: "crackle", c1: "#f2856d", c2: "#ffe0d2", size: 0.85 },
      { at: 4.0, x: 0.5, y: 0.3, kind: "willow", c1: "#e9a73c", c2: "#fff0c2", size: 1.6 },
    ];
    const bursts: Burst[] = plan.map((p) => {
      const n = p.kind === "willow" ? 90 : p.kind === "crackle" ? 60 : 84;
      return {
        ...p,
        sparks: Array.from({ length: n }, (_, k) => ({
          a: (k / n) * Math.PI * 2 + rnd() * 0.12,
          v: p.kind === "ring" ? (k % 2 ? 1 : 0.55) : 0.45 + rnd() * 0.55,
          tw: rnd() * 6.28,
        })),
      };
    });
    const LIFE = 2.6;
    const start = performance.now();
    let raf = 0;
    // where a spark is, u seconds after its burst: fast out, slowing, then falling
    const pos = (b: Burst, p: Burst["sparks"][number], u: number, R: number) => {
      const slow = b.kind === "willow" ? 1.6 : 2.4;
      const r = R * b.size * p.v * (1 - Math.exp(-u * slow)) / (1 - Math.exp(-LIFE * slow));
      const g = (b.kind === "willow" ? 70 : 36) * dpr * u * u;
      return [b.x * c.width + Math.cos(p.a) * r, b.y * c.height + Math.sin(p.a) * r * 0.92 + g];
    };
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, c.width, c.height);
      const R = Math.min(c.width, c.height) * 0.3;
      ctx.lineCap = "round";
      for (const b of bursts) {
        const bx = b.x * c.width, by = b.y * c.height;
        // the rocket: a thin rising line with a glittering tail
        const up = t - (b.at - 0.6);
        if (up >= 0 && up < 0.6) {
          const k = 1 - Math.pow(1 - up / 0.6, 2);
          const y0 = c.height * 1.05, yy = y0 + (by - y0) * k;
          const grad = ctx.createLinearGradient(bx, yy, bx, yy + 90 * dpr);
          grad.addColorStop(0, b.c2); grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.globalAlpha = 0.9; ctx.strokeStyle = grad; ctx.lineWidth = 2 * dpr;
          ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx + Math.sin(up * 9) * 2 * dpr, yy + 90 * dpr); ctx.stroke();
          ctx.fillStyle = b.c1; ctx.beginPath(); ctx.arc(bx, yy, 2.6 * dpr, 0, Math.PI * 2); ctx.fill();
        }
        const u = t - b.at;
        if (u < 0 || u > LIFE) continue;
        const life = u / LIFE;
        // flash and bloom
        if (u < 0.7) {
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, R * 0.7 * b.size);
          g.addColorStop(0, b.c2); g.addColorStop(0.35, b.c1); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.globalAlpha = 0.28 * (1 - u / 0.7); ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(bx, by, R * 0.7 * b.size, 0, Math.PI * 2); ctx.fill();
        }
        const fade = life < 0.55 ? 1 : 1 - (life - 0.55) / 0.45;
        b.sparks.forEach((p, k) => {
          const col = b.kind === "ring" ? (p.v === 1 ? b.c1 : b.c2) : k % 5 === 0 ? b.c2 : b.c1;
          // a tail of earlier positions, thinning out behind the head
          const tail = b.kind === "willow" ? 9 : 6;
          for (let j = tail; j >= 0; j--) {
            const uj = Math.max(u - j * 0.035, 0);
            const [x0, y0] = pos(b, p, Math.max(uj - 0.035, 0), R);
            const [x1, y1] = pos(b, p, uj, R);
            ctx.globalAlpha = Math.max(fade, 0) * (1 - j / (tail + 1)) * 0.85;
            ctx.strokeStyle = col;
            ctx.lineWidth = dpr * (b.kind === "willow" ? 1.6 : 2.2) * (1 - j / (tail + 2)) * (1 - life * 0.4);
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          }
          // glitter: heads twinkle as they fade, crackles pop late
          const [hx, hy] = pos(b, p, u, R);
          const tw = 0.5 + 0.5 * Math.sin(u * 30 + p.tw);
          if (life > 0.35 || b.kind === "crackle") {
            ctx.globalAlpha = Math.max(fade, 0) * tw * (b.kind === "crackle" ? 1 : 0.7);
            ctx.fillStyle = b.c2;
            ctx.beginPath(); ctx.arc(hx, hy, dpr * (b.kind === "crackle" ? 2.4 : 1.5) * tw, 0, Math.PI * 2); ctx.fill();
          }
        });
      }
      ctx.globalAlpha = 1;
      if (t < 6.2) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const done = window.setTimeout(() => setShow(false), 6200);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); window.removeEventListener("resize", size); };
  }, [show]);

  if (!show) return null;
  return (
    <div className="ny-intro" onClick={() => setShow(false)} role="presentation">
      <canvas ref={canvas} className="ny-sparks" aria-hidden="true" />
      <div className="ny-count" aria-hidden="true">
        <span>3</span>
        <span>2</span>
        <span>1</span>
      </div>
      <div className="ny-year">
        <small>Happy New Year</small>
        {year}
      </div>
    </div>
  );
}
