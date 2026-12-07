import { useEffect, useRef } from "react";

type Pt = [number, number];
// Right half of a human silhouette in figure units (x: -0.5..0.5 of width, y: 0..1 of height); mirrored for the left.
const OUTLINE: Pt[] = [[0.04, 0.15], [0.05, 0.175], [0.2, 0.2], [0.25, 0.24], [0.29, 0.38], [0.33, 0.52], [0.35, 0.58], [0.36, 0.62], [0.31, 0.63], [0.28, 0.52], [0.23, 0.38], [0.19, 0.3], [0.17, 0.42], [0.15, 0.5], [0.16, 0.56], [0.15, 0.75], [0.12, 0.93], [0.14, 0.98], [0.05, 0.98], [0.05, 0.93], [0.04, 0.75], [0.015, 0.58], [0, 0.57]];
const RIGHT_NERVES: Pt[][] = [
  [[0, 0.19], [0.12, 0.21], [0.22, 0.25], [0.27, 0.38], [0.31, 0.52], [0.33, 0.6]],
  [[0.27, 0.38], [0.25, 0.47], [0.3, 0.6]],
  [[0, 0.26], [0.08, 0.27], [0.16, 0.29]], [[0, 0.31], [0.08, 0.32], [0.15, 0.34]],
  [[0, 0.36], [0.08, 0.37], [0.15, 0.4]], [[0, 0.41], [0.07, 0.43], [0.14, 0.46]],
  [[0, 0.55], [0.06, 0.6], [0.09, 0.75], [0.09, 0.93], [0.1, 0.97]],
  [[0.09, 0.75], [0.12, 0.85], [0.13, 0.95]], [[0.06, 0.6], [0.12, 0.66]],
];
const NERVES: Pt[][] = [[[0, 0.1], [0, 0.56]], ...RIGHT_NERVES, ...RIGHT_NERVES.map((p) => p.map(([x, y]) => [-x, y] as Pt))];

/** Full-page animated nervous system: a glowing human figure with signals running from the brain along spine and nerves. */
export function NeuralBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const cyan = css.getPropertyValue("--primary").trim() || "oklch(0.84 0.15 195)";
    const violet = css.getPropertyValue("--primary-glow").trim() || "oklch(0.66 0.22 255)";
    const gold = css.getPropertyValue("--accent").trim() || "oklch(0.8 0.14 85)";
    type Pulse = { path: Pt[]; lens: number[]; total: number; t: number; s: number; c: string };
    type Dust = { x: number; y: number; vx: number; vy: number; r: number };
    let w = 0, h = 0, raf = 0, fh = 0, fw = 0, ox = 0, oy = 0;
    let pulses: Pulse[] = [];
    let dust: Dust[] = [];
    let brain: Pt[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const P = ([x, y]: Pt): Pt => [ox + x * fw, oy + y * fh];

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fh = Math.min(h * 0.94, (w * 0.9) / 0.75); fw = fh * 0.75 * 0.62;
      ox = w / 2; oy = (h - fh) / 2;
      brain = Array.from({ length: 26 }, () => { const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()); return [Math.cos(a) * r * 0.075, 0.07 + Math.sin(a) * r * 0.055] as Pt; });
      dust = Array.from({ length: Math.round(Math.min(60, (w * h) / 26000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: 0.6 + Math.random() * 1.2 }));
      pulses = [];
    };

    const spawn = () => {
      const base = NERVES[Math.floor(Math.random() * NERVES.length)] ?? NERVES[0]!;
      const start = brain[Math.floor(Math.random() * brain.length)] ?? [0, 0.07];
      const path: Pt[] = base[0]?.[0] === 0 ? [start, [0, 0.13], ...base] : base;
      const pts = path.map(P);
      const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]));
      pulses.push({ path, lens, total: lens.reduce((a, b) => a + b, 0), t: 0, s: 1.6 + Math.random() * 2.2, c: Math.random() < 0.35 ? gold : cyan });
    };
    const at = (p: Pulse, d: number): Pt => {
      for (let i = 0; i < p.lens.length; i++) {
        const l = p.lens[i] ?? 0;
        if (d <= l) { const a = P(p.path[i]!), b = P(p.path[i + 1]!), k = l ? d / l : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
        d -= l;
      }
      return P(p.path[p.path.length - 1]!);
    };
    const line = (pts: Pt[]) => { ctx.beginPath(); pts.forEach((p, i) => { const [x, y] = P(p); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      // ambient synapse dust
      for (const d of dust) {
        if (!reduce) { d.x += d.vx; d.y += d.vy; }
        if (d.x < 0 || d.x > w) d.vx *= -1;
        if (d.y < 0 || d.y > h) d.vy *= -1;
        ctx.globalAlpha = 0.35; ctx.fillStyle = violet;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      // body silhouette
      ctx.shadowColor = violet; ctx.shadowBlur = 18; ctx.lineWidth = 1.2; ctx.strokeStyle = violet; ctx.globalAlpha = 0.35;
      const [hx, hy] = P([0, 0.075]);
      ctx.beginPath(); ctx.ellipse(hx, hy, 0.085 * fw, 0.075 * fh, 0, 0, Math.PI * 2); ctx.stroke();
      line([...OUTLINE.map(([x, y]) => [-x, y] as Pt).reverse(), ...OUTLINE]);
      // nerves
      ctx.shadowColor = cyan; ctx.shadowBlur = 10; ctx.strokeStyle = cyan; ctx.globalAlpha = 0.28; ctx.lineWidth = 1;
      NERVES.forEach(line);
      ctx.lineWidth = 2.2; ctx.globalAlpha = 0.4; line([[0, 0.12], [0, 0.56]]);
      // brain neurons
      ctx.globalAlpha = 0.25; ctx.lineWidth = 0.6;
      for (let i = 0; i < brain.length; i++) for (let j = i + 1; j < brain.length; j++) {
        const a = brain[i]!, b = brain[j]!;
        if (Math.hypot(a[0] - b[0], (a[1] - b[1]) * 1.4) < 0.045) line([a, b]);
      }
      ctx.globalAlpha = 0.8; ctx.fillStyle = cyan;
      for (const n of brain) { const [x, y] = P(n); ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); }
      // signals
      if (!reduce && pulses.length < 34 && Math.random() < 0.18) spawn();
      ctx.globalAlpha = 1;
      pulses = pulses.filter((p) => {
        p.t += p.s;
        if (p.t >= p.total) return false;
        for (let k = 0; k < 6; k++) {
          const [x, y] = at(p, Math.max(0, p.t - k * 4));
          ctx.globalAlpha = 1 - k / 6; ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 16;
          ctx.beginPath(); ctx.arc(x, y, 2.4 - k * 0.3, 0, Math.PI * 2); ctx.fill();
        }
        return true;
      });
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    resize(); frame();
    const onResize = () => { resize(); if (reduce) frame(); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);

  return <canvas ref={ref} aria-hidden data-testid="neural-bg" className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-60" />;
}
