import { useEffect, useRef } from "react";

/** Full-page animated neural network: drifting neurons, synapse links and travelling signal pulses. */
export function NeuralBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const cyan = css.getPropertyValue("--primary").trim() || "oklch(0.84 0.15 195)";
    const violet = css.getPropertyValue("--secondary").trim() || "oklch(0.6 0.2 295)";
    const gold = css.getPropertyValue("--accent").trim() || "oklch(0.8 0.14 85)";
    type N = { x: number; y: number; vx: number; vy: number; r: number };
    type P = { a: number; b: number; t: number; s: number };
    let nodes: N[] = [];
    let pulses: P[] = [];
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const LINK = 150;

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 14000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.8,
      }));
      pulses = [];
    };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        if (!reduce) { n.x += n.vx; n.y += n.vy; }
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]!, b = nodes[j]!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.globalAlpha = (1 - d / LINK) * 0.35;
            ctx.strokeStyle = (i + j) % 3 ? cyan : violet;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (!reduce && pulses.length < 40 && Math.random() < 0.0008) pulses.push({ a: i, b: j, t: 0, s: 0.008 + Math.random() * 0.015 });
          }
        }
      }
      ctx.globalAlpha = 1;
      for (const n of nodes) {
        ctx.fillStyle = cyan; ctx.shadowColor = cyan; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      pulses = pulses.filter((p) => {
        p.t += p.s;
        const a = nodes[p.a], b = nodes[p.b];
        if (!a || !b || p.t >= 1) return false;
        const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
        ctx.fillStyle = gold; ctx.shadowColor = gold; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        return true;
      });
      ctx.shadowBlur = 0;
      if (!reduce) raf = requestAnimationFrame(frame);
    };

    resize(); frame();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={ref} aria-hidden data-testid="neural-bg" className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-70" />;
}
