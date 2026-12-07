import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { galleryRowA, galleryRowB } from "./content";

const pics = [...galleryRowA, ...galleryRowB];
const REGIONS = ["Frontal", "Parietal", "Temporal", "Occipital", "Cerebellum", "Motor", "Sensory", "Limbic", "Insula"];

const TILES = pics.map((src, i) => ({ src, label: `${REGIONS[i % REGIONS.length]} memory ${Math.floor(i / REGIONS.length) + 1}` }));
const BrainModelViewport = lazy(() => import('./BrainModelViewport'));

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
    return { left: `${50 + Math.cos(a) * 32}%`, top: `${50 + Math.sin(a) * 39}%` };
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
          <Button variant="outline" type="button" onClick={recall} disabled={recalling} className="shrink-0 rounded-full border border-primary px-5 py-2 text-sm text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
            {recalling ? "Recalling…" : "Recall all memories"}
          </Button>
        </div>
        <div className="brain-stage relative mx-auto mt-10 grid h-[480px] max-w-[1000px] place-items-center sm:h-[640px]" onMouseLeave={() => pick(null)}>
          <ClientOnly fallback={<div className="brain-viewport" />}>
            <Suspense fallback={<div className="brain-viewport" />}>
              <BrainModelViewport active={active} allColor={allColor} onPick={pick} />
            </Suspense>
          </ClientOnly>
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
        <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Festival memories">
          {TILES.map((t, i) => <Button key={t.src} variant="ghost" size="icon" aria-label={t.label} aria-pressed={active === i} onClick={() => pick(i)} className="memory-selector"><img src={t.src} alt="" loading="lazy" /></Button>)}
        </div>
        {allColor && <p className="mt-4 text-center text-sm text-muted-foreground">Every memory recalled.</p>}
      </div>
    </section>
  );
}
