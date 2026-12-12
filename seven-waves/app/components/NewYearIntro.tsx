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
      { at: 3.6, x: 0.27, y: 0.36, kind: "peony", c1: "#ffb38a", c2: "#fff1e0", size: 1 },
      { at: 4.15, x: 0.73, y: 0.3, kind: "ring", c1: "#5fe0d6", c2: "#ffd27a", size: 1.05 },
      { at: 4.7, x: 0.5, y: 0.2, kind: "willow", c1: "#ffc65c", c2: "#fff3cf", size: 1.25 },
      { at: 5.2, x: 0.16, y: 0.22, kind: "ring", c1: "#ff8fa3", c2: "#9ff0e8", size: 0.9 },
      { at: 5.65, x: 0.84, y: 0.46, kind: "crackle", c1: "#ffd27a", c2: "#ffffff", size: 0.9 },
      { at: 6.1, x: 0.36, y: 0.15, kind: "peony", c1: "#5fe0d6", c2: "#e6fffb", size: 0.95 },
      { at: 6.5, x: 0.66, y: 0.18, kind: "peony", c1: "#ff8fa3", c2: "#ffe6ec", size: 0.95 },
      { at: 6.95, x: 0.2, y: 0.5, kind: "crackle", c1: "#ffb38a", c2: "#ffffff", size: 0.85 },
      { at: 7.35, x: 0.8, y: 0.22, kind: "ring", c1: "#ffd27a", c2: "#5fe0d6", size: 1 },
      { at: 7.8, x: 0.32, y: 0.28, kind: "willow", c1: "#ffc65c", c2: "#fff3cf", size: 1.1 },
      { at: 8.15, x: 0.68, y: 0.3, kind: "willow", c1: "#ffc65c", c2: "#fff3cf", size: 1.1 },
      { at: 8.5, x: 0.5, y: 0.26, kind: "willow", c1: "#ffc65c", c2: "#fff6dc", size: 1.7 },
      { at: 8.75, x: 0.24, y: 0.18, kind: "crackle", c1: "#ffd27a", c2: "#ffffff", size: 0.8 },
      { at: 8.9, x: 0.76, y: 0.16, kind: "crackle", c1: "#ff8fa3", c2: "#ffffff", size: 0.8 },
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
    const LIFE = 3.0;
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
      ctx.globalCompositeOperation = "lighter";
      // a few quiet stars
      for (let k = 0; k < 70; k++) {
        const sx = ((k * 97.3) % 100) / 100, sy = ((k * 53.7) % 61) / 100;
        ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t * 1.5 + k);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(sx * c.width, sy * c.height, dpr, dpr);
      }
      for (const b of bursts) {
        const bx = b.x * c.width, by = b.y * c.height;
        // the rocket: a thin rising line with a glittering tail
        const up = t - (b.at - 0.9);
        if (up >= 0 && up < 0.9) {
          const k = 1 - Math.pow(1 - up / 0.9, 2);
          const y0 = c.height * 1.05, yy = y0 + (by - y0) * k;
          const grad = ctx.createLinearGradient(bx, yy, bx, yy + 90 * dpr);
          grad.addColorStop(0, b.c2); grad.addColorStop(1, "rgba(0,0,0,0)");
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
          g.addColorStop(0, b.c2); g.addColorStop(0.3, b.c1); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = 0.22 * (1 - u / 0.7); ctx.fillStyle = g;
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
            ctx.globalAlpha = Math.max(fade, 0) * Math.pow(1 - j / (tail + 1), 1.6) * 0.9;
            ctx.strokeStyle = col;
            ctx.lineWidth = dpr * (b.kind === "willow" ? 1.6 : 2.2) * (1 - j / (tail + 2)) * (1 - life * 0.4);
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          }
          // glitter: heads twinkle as they fade, crackles pop late
          const [hx, hy] = pos(b, p, u, R);
          const tw = 0.5 + 0.5 * Math.sin(u * 30 + p.tw);
          const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 7 * dpr);
          glow.addColorStop(0, b.c2); glow.addColorStop(0.25, col); glow.addColorStop(1, "rgba(0,0,0,0)");
          ctx.globalAlpha = Math.max(fade, 0) * (life > 0.4 || b.kind === "crackle" ? 0.35 + 0.65 * tw : 1) * 0.8;
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(hx, hy, 7 * dpr, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (t < 12.2) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const done = window.setTimeout(() => setShow(false), 12200);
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
