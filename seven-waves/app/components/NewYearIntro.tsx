"use client";
import { useEffect, useRef, useState } from "react";

/**
 * A short New Year's opening: 3, 2, 1, fireworks, the year, then the board.
 * Shows once per board per session, skips on click, and never runs with reduced motion.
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
    const COLORS = ["#f2856d", "#2fb3ab", "#e9a73c", "#e8798f", "#4fc3bd", "#f0a14a"];
    // Seeded, so every opening looks composed rather than random.
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const bursts = [0.18, 0.36, 0.52, 0.66, 0.8, 0.93].map((at, k) => ({
      at: 1.25 + at,
      x: [0.24, 0.72, 0.42, 0.84, 0.15, 0.6][k],
      y: [0.32, 0.26, 0.2, 0.42, 0.5, 0.36][k],
      color: COLORS[k % COLORS.length],
      sparks: Array.from({ length: 72 }, () => ({ a: rnd() * Math.PI * 2, v: 0.55 + rnd() * 0.6 })),
    }));
    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, c.width, c.height);
      const R = Math.min(c.width, c.height) * 0.3;
      ctx.lineCap = "round";
      for (const b of bursts) {
        const bx = b.x * c.width, by = b.y * c.height;
        // the rocket rising to its burst
        const up = t - (b.at - 0.35);
        if (up >= 0 && up < 0.35) {
          const k = up / 0.35, y0 = c.height * 1.02, yy = y0 + (by - y0) * (1 - Math.pow(1 - k, 2));
          ctx.strokeStyle = b.color; ctx.globalAlpha = 0.85; ctx.lineWidth = 2.2 * dpr;
          ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx, yy + 46 * dpr); ctx.stroke();
        }
        const u = t - b.at;
        if (u < 0 || u > 1.5) continue;
        const e = 1 - Math.pow(1 - Math.min(u / 1.0, 1), 3);
        const fade = u < 0.95 ? 1 : 1 - (u - 0.95) / 0.55;
        // a soft bloom at the heart of the burst
        if (u < 0.5) {
          const g = ctx.createRadialGradient(bx, by, 0, bx, by, R * 0.5);
          g.addColorStop(0, b.color); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.globalAlpha = 0.22 * (1 - u / 0.5); ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(bx, by, R * 0.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = b.color;
        for (const p of b.sparks) {
          const r = R * p.v * e, r0 = R * p.v * Math.max(e - 0.16, 0);
          const drop = 34 * dpr * u * u;
          ctx.globalAlpha = Math.max(fade, 0) * (0.7 + 0.3 * Math.sin(u * 40 + p.a * 9));
          ctx.lineWidth = 2.6 * dpr * (1 - e * 0.5);
          ctx.beginPath();
          ctx.moveTo(bx + Math.cos(p.a) * r0, by + Math.sin(p.a) * r0 + drop * 0.8);
          ctx.lineTo(bx + Math.cos(p.a) * r, by + Math.sin(p.a) * r + drop);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      if (t < 3.6) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const done = window.setTimeout(() => setShow(false), 3600);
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
