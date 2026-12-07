import { useEffect, useRef, useState } from "react";
import { galleryRowA, galleryRowB } from "./content";

type Lobe = { name: string; caption: string; d: string; box: [number, number, number, number]; c: [number, number]; folds: string[] };
const pics = [...galleryRowA, ...galleryRowB];
const LOBES: Lobe[] = [
  { name: "Prefrontal Cortex", caption: "Where every plan for the fest first took shape.", d: "M40,250 C30,170 80,90 170,70 L210,190 L120,300 C80,300 50,290 40,250Z", box: [30, 60, 190, 250], c: [120, 190], folds: ["M70,220 C100,190 90,150 130,130", "M90,270 C130,240 150,200 180,180"] },
  { name: "Motor Cortex", caption: "Muscle memory from the courts and the stage.", d: "M170,70 C220,50 270,45 300,50 L285,190 L210,190Z", box: [165, 40, 140, 155], c: [240, 120], folds: ["M200,80 C230,110 220,150 250,180", "M260,60 C270,100 260,140 280,170"] },
  { name: "Somatosensory Cortex", caption: "The rush of the crowd, felt all over again.", d: "M300,50 C340,45 380,55 400,65 L380,195 L285,190Z", box: [280, 40, 125, 160], c: [340, 120], folds: ["M310,70 C330,110 310,150 330,185", "M360,65 C370,110 350,150 365,190"] },
  { name: "Parietal Lobe", caption: "Every face, every friend, every moment mapped.", d: "M400,65 C470,85 520,130 530,180 L460,230 L380,195Z", box: [375, 60, 160, 175], c: [455, 150], folds: ["M410,100 C450,110 470,140 500,160", "M400,150 C430,160 440,190 465,205"] },
  { name: "Occipital Lobe", caption: "The lights and colours we still see.", d: "M530,180 C560,230 555,290 520,320 L440,300 L460,230Z", box: [435, 175, 125, 150], c: [500, 260], folds: ["M520,210 C500,240 520,270 495,300"] },
  { name: "Temporal Lobe", caption: "Songs from the pronites, still on repeat.", d: "M120,300 L210,190 L285,190 L380,195 L460,230 L440,300 C380,340 260,350 190,345 C150,340 125,325 120,300Z", box: [115, 185, 350, 165], c: [290, 270], folds: ["M170,300 C230,260 300,280 360,250", "M200,330 C260,310 330,320 420,280"] },
  { name: "Cerebellum", caption: "Balance — between competing and celebrating.", d: "M440,300 L520,320 C530,360 490,395 430,395 C390,395 370,370 380,345 C400,335 425,320 440,300Z", box: [375, 295, 160, 105], c: [455, 350], folds: ["M395,350 C430,340 470,345 510,335", "M400,375 C440,365 480,370 505,360"] },
  { name: "Brain Stem", caption: "The heartbeat that kept the fest alive.", d: "M330,345 C350,345 370,348 380,345 C372,372 388,394 398,402 L372,435 L342,435 C346,400 336,372 330,345Z", box: [328, 340, 75, 98], c: [360, 390], folds: ["M350,355 C358,385 352,410 358,430"] },
];
const XRAY = "grayscale(1) invert(1) sepia(1) hue-rotate(170deg) saturate(3)";

export function BrainGallery() {
  const [active, setActive] = useState<number | null>(null);
  const [allColor, setAllColor] = useState(false);
  const [recalling, setRecalling] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const pick = (i: number) => { if (!recalling) { setAllColor(false); setActive(i); } };
  const recall = () => {
    window.clearTimeout(timer.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAllColor(false);
    setRecalling(true);
    const step = (i: number) => {
      if (i >= LOBES.length) { setActive(null); setAllColor(true); setRecalling(false); return; }
      setActive(i);
      timer.current = window.setTimeout(() => step(i + 1), reduce ? 900 : 1400);
    };
    step(0);
  };
  const lobe = active !== null ? LOBES[active] : undefined;

  return (
    <section id="gallery" className="memory-section relative z-[1] py-24">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.3em] text-primary uppercase">Gallery</p>
            <h2 className="text-cyber mt-3 font-display text-3xl font-bold sm:text-5xl">Moments stored in memory</h2>
            <p className="mt-3 text-sm text-muted-foreground">Hover or tap a part of the brain to recall a memory.</p>
          </div>
          <button type="button" onClick={recall} disabled={recalling} className="shrink-0 rounded-full border border-primary px-5 py-2 text-sm text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-60">
            {recalling ? "Recalling…" : "Recall all memories"}
          </button>
        </div>
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
          <svg viewBox="0 0 600 445" className="h-auto w-full" role="group" aria-label="Brain made of festival memories" onMouseLeave={() => !recalling && setActive(null)}>
            <defs>
              {LOBES.map((l, i) => <clipPath key={i} id={`lobe-${i}`}><path d={l.d} /></clipPath>)}
            </defs>
            {LOBES.map((l, i) => {
              const on = allColor || active === i;
              const [x, y, w, h] = l.box;
              return (
                <g key={l.name} role="button" tabIndex={0} aria-label={l.name} aria-pressed={active === i} className="cursor-pointer outline-hidden"
                  onMouseEnter={() => pick(i)} onFocus={() => pick(i)} onClick={() => pick(i)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } }}>
                  <g clipPath={`url(#lobe-${i})`}>
                    <image href={pics[i % pics.length]} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" style={{ filter: on ? "none" : XRAY, transition: "filter 0.5s ease" }} />
                    {!on && l.folds.map((f, k) => <path key={k} d={f} className="brain-fold" style={{ animationDelay: `${(i + k) * 0.35}s` }} />)}
                  </g>
                  <path d={l.d} className={`lobe-outline ${active === i ? "is-active" : ""}`} />
                </g>
              );
            })}
          </svg>
          <div className="min-h-[18rem]" aria-live="polite">
            {lobe && active !== null ? (
              <figure key={active} className="memory-card cyber-panel overflow-hidden" style={{ ["--ox" as string]: `${(lobe.c[0] / 600) * 100}%`, ["--oy" as string]: `${(lobe.c[1] / 445) * 100}%` }}>
                <img src={pics[active % pics.length]} alt={`${lobe.name} memory`} className="aspect-[4/3] w-full object-cover" />
                <figcaption className="p-5">
                  <p className="text-xs tracking-[0.25em] text-primary uppercase">{lobe.name}</p>
                  <p className="mt-2 text-foreground">{lobe.caption}</p>
                </figcaption>
              </figure>
            ) : (
              <div className="grid h-full min-h-[18rem] place-items-center rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                {allColor ? "Every memory recalled. Choose a lobe to relive one." : "Select a lobe to bring a memory back to colour."}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
