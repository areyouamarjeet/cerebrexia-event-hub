import { useEffect, useRef, useState } from "react";
import { galleryRowA, galleryRowB } from "./content";

const pics = [...galleryRowA, ...galleryRowB];
const REGIONS = ["Frontal", "Parietal", "Temporal", "Occipital", "Cerebellum", "Motor", "Sensory", "Limbic", "Insula"];
const XRAY = "grayscale(1) invert(1) sepia(1) hue-rotate(170deg) saturate(3)";

// Photos placed as gyri on two ellipsoid hemispheres (fibonacci distribution).
const SURFACE = [...pics, ...pics];
const TILES = SURFACE.map((src, i) => {
  const n = SURFACE.length;
  const y = 1 - ((i + 0.5) / n) * 1.75; // skip very bottom (brain stem area)
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const t = i * 2.399963;
  const nx = Math.cos(t) * r, nz = Math.sin(t) * r;
  const x = nx * 200 + Math.sign(nx || 1) * 12, yy = -y * 125 + (y < -0.4 ? 15 : 0), z = nz * 165;
  const ry = (Math.atan2(nx, nz) * 180) / Math.PI;
  const rx = (Math.asin(y) * 180) / Math.PI * 0.8;
  const radius = ["48% 52% 44% 56% / 55% 45% 55% 45%", "60% 40% 52% 48% / 42% 58% 42% 58%", "45% 55% 60% 40% / 50% 40% 60% 50%"][i % 3];
  return { src, x, y: yy, z, ry, rx, radius, label: `${REGIONS[i % REGIONS.length]} memory ${Math.floor(i / REGIONS.length) + 1}` };
});

export function BrainGallery() {
  const [active, setActive] = useState<number | null>(null);
  const [allColor, setAllColor] = useState(false);
  const [recalling, setRecalling] = useState(false);
  const [recalled, setRecalled] = useState<number[]>([]);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (i: number | null) => { if (!recalling) { setAllColor(false); setRecalled([]); setActive(i); } };
  const recall = () => {
    window.clearTimeout(timer.current);
    setAllColor(false);
    setRecalling(true);
    setRecalled([]);
    const step = (i: number) => {
      if (i >= TILES.length) { setActive(null); setAllColor(true); setRecalling(false); return; }
      setActive(i);
      setRecalled((r) => [...r, i]);
      timer.current = window.setTimeout(() => step(i + 1), 700);
    };
    step(0);
  };
  // Each memory opens at its own slot on an oval orbit around the brain.
  const slot = (i: number) => {
    const a = (i / TILES.length) * Math.PI * 2 - Math.PI / 2;
    return { left: `${50 + Math.cos(a) * 42}%`, top: `${50 + Math.sin(a) * 44}%` };
  };
  const shown = active === null ? recalled : recalled.includes(active) ? recalled : [...recalled, active];

  return (
    <section id="gallery" className="memory-section relative z-[1] overflow-hidden py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary uppercase">Gallery</p>
            <h2 className="text-cyber mt-3 font-display text-3xl font-bold sm:text-5xl">Moments stored in memory</h2>
            <p className="mt-3 text-sm text-muted-foreground">Hover or tap a fold of the brain to recall a memory.</p>
          </div>
          <button type="button" onClick={recall} disabled={recalling} className="shrink-0 rounded-full border border-primary px-5 py-2 text-sm text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
            {recalling ? "Recalling…" : "Recall all memories"}
          </button>
        </div>
        <div className="brain-stage relative mx-auto mt-10 grid h-[480px] max-w-[1000px] place-items-center sm:h-[640px]" onMouseLeave={() => pick(null)}>
          <div className="brain-scale">
            <div className="brain-3d" role="group" aria-label="Rotating brain made of festival memories">
              <div className="brain-core" />
              <div className="brain-fissure" />
              {TILES.map((t, i) => {
                const on = allColor || active === i;
                return (
                  <button key={i} type="button" aria-label={t.label} aria-pressed={active === i}
                    className={`brain-gyrus ${active === i ? "is-active" : ""}`}
                    style={{ transform: `translate3d(${t.x}px, ${t.y}px, ${t.z}px) rotateY(${t.ry}deg) rotateX(${t.rx}deg)`, borderRadius: t.radius }}
                    onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(i)}>
                    <img src={t.src} alt="" loading="lazy" style={{ filter: on ? "none" : XRAY, borderRadius: t.radius }} />
                  </button>
                );
              })}
            </div>
          </div>
          <div aria-live="polite" className="pointer-events-none absolute inset-0">
            {shown.map((i) => {
              const t = TILES[i];
              if (!t) return null;
              const isActive = i === active;
              return (
                <figure key={i} style={slot(i)} className={`memory-orb absolute -translate-x-1/2 -translate-y-1/2 ${isActive ? "is-active" : ""}`}>
                  <img src={t.src} alt={t.label} className="h-full w-full rounded-[50%] object-cover" />
                  {isActive && <figcaption className="absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-background/85 px-3 py-1 text-[10px] tracking-[0.2em] text-primary uppercase">{t.label}</figcaption>}
                </figure>
              );
            })}
          </div>
        </div>
        {allColor && <p className="mt-4 text-center text-sm text-muted-foreground">Every memory recalled.</p>}
      </div>
    </section>
  );
}
