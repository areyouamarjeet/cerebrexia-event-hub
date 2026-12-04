import { useEffect, useRef, useState, type ReactNode } from "react";
import { eventFilters, events, type EventFilter, faqs, galleryRowA, galleryRowB, images, stats } from "./content";

const nav = [
  { id: "lore", label: "Lore" },
  { id: "register", label: "Register" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "faq", label: "FAQ" },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-display text-xs tracking-[0.35em] text-primary uppercase">{children}</p>;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`transition-all duration-700 motion-reduce:transition-none ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"} ${className}`}>
      {children}
    </div>
  );
}

function Loader() {
  return (
    <div aria-hidden className="loader-fade pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-background">
      <img src={images.logo} alt="" className="h-24 w-24 animate-pulse object-contain" />
      <p className="font-display text-xs tracking-[0.4em] text-muted-foreground uppercase">Initializing</p>
    </div>
  );
}

function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <a href="#top" className="flex shrink-0 items-center gap-2">
          <img src={images.logo} alt="Cerebrexia Logo" className="h-9 w-9 object-contain" />
          <span className="font-display text-sm font-bold tracking-widest">CEREBREXIA</span>
        </a>
        <nav className="hidden gap-7 md:flex">
          {nav.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="text-sm text-muted-foreground transition-colors hover:text-primary">{n.label}</a>
          ))}
        </nav>
        <a href="#register" className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary-glow">Register</a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 text-center">
      <img src={images.heroPoster} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="absolute inset-0 bg-linear-to-b from-overlay/60 via-overlay/30 to-background" />
      <div className="relative w-full max-w-6xl pt-20">
        <Eyebrow>India's Biggest Medical College</Eyebrow>
        <p className="mt-2 text-sm tracking-[0.25em] text-foreground/80 uppercase">Cultural &amp; Sports Festival</p>
        <h1 className="text-gold mt-6 font-display text-[11vw] font-black tracking-tight lg:text-9xl">CEREBREXIA'26</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-foreground/85">Four days. Hundreds of stages. One incredible story, and you're in it. The 51st edition returns louder than ever.</p>
        <a href="#lore" className="mt-14 inline-flex flex-col items-center gap-2 text-xs tracking-[0.4em] text-muted-foreground">
          SCROLL <span className="h-10 w-px animate-pulse bg-primary" />
        </a>
      </div>
    </section>
  );
}

function Lore() {
  return (
    <section id="lore" className="mx-auto max-w-6xl px-5 py-28">
      <div className="grid items-center gap-14 md:grid-cols-2">
        <Reveal>
          <Eyebrow>The Lore</Eyebrow>
          <h2 className="text-gold mt-4 font-display text-4xl font-bold sm:text-5xl">THE CROWNED DIAGNOSIS</h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">Once a year, IGIMS puts down its stethoscopes and picks up something louder. The wards go quiet, the mic checks begin, and a different kind of examination takes over — one measured in applause, not vitals.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">High above it all watches the Crowned Intellect — a mind crowned in gold and grief, weeping starlight over every raised hand in the crowd below. It does not reward the loudest symptom. It rewards the one that holds composure under the brightest lights.</p>
        </Reveal>
        <Reveal>
          <div className="glow rounded-3xl border border-border bg-card p-8 text-center">
            <img src={images.logo} alt="The Crowned Intellect" loading="lazy" className="mx-auto h-56 w-56 object-contain" />
            <p className="mt-6 text-xs tracking-[0.3em] text-muted-foreground uppercase">The Presiding Figure</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-primary">THE CROWNED INTELLECT</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Part diagnosis, part decree. The Crowned Intellect presides over Cerebrexia the way a senior clinician reads a chart — missing nothing, rushing nothing. Every category, from the debate floor to the football pitch, unfolds under its watch. Step into any of the 70+ events and you step into its court.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Access() {
  const cards = [
    { tag: "70+ Competitions", sub: "All courts", title: "EXPLORE EVENTS", body: "Compete across Sports, Cultural, Dance, Music, Literary and Fine Arts arenas.", cta: "Explore Events →", href: "#events" },
    { tag: "Pronites Only", sub: "Single & Group Basic Registration (BR)", title: "BASIC REGISTRATION (BR)", body: "Pronites only. Register individually or as a group with default 9+1 group savings (1 free per 10 people) at checkout.", cta: "Basic Registration (BR) →", href: "#faq" },
  ];
  return (
    <section id="register" className="mx-auto max-w-6xl px-5 py-24 text-center">
      <Reveal>
        <Eyebrow>Official Registration</Eyebrow>
        <h2 className="text-gold mt-4 font-display text-4xl font-bold sm:text-5xl">CHOOSE YOUR ACCESS</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Compete across 70+ sports and cultural events, or secure access to star pronites with Basic Registration (BR).</p>
      </Reveal>
      <div className="mt-14 grid gap-6 text-left md:grid-cols-2">
        {cards.map((c) => (
          <Reveal key={c.title}>
            <div className="group h-full rounded-3xl border border-border bg-card p-8 transition hover:border-primary hover:glow">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground">{c.tag}</span>
                <span className="text-muted-foreground">{c.sub}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold">{c.title}</h3>
              <p className="mt-3 text-muted-foreground">{c.body}</p>
              <a href={c.href} className="mt-8 inline-block font-semibold text-primary">{c.cta}</a>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1600);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function Stats() {
  return (
    <section className="border-y border-border bg-card/50 px-5 py-24 text-center">
      <Eyebrow>Unleashing The Fire Within</Eyebrow>
      <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">One edition. Endless goosebumps.</h2>
      <div className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-10 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="text-gold font-display text-5xl font-black sm:text-6xl"><Counter to={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 text-sm tracking-widest text-muted-foreground uppercase">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Cases() {
  const [filter, setFilter] = useState<EventFilter>("All Cases");
  const numbered = events.map((e, i) => ({ ...e, n: i + 1 }));
  const shown = filter === "All Cases" ? numbered : numbered.filter((e) => e.cat === filter);

  return (
    <section id="events" className="mx-auto max-w-6xl px-5 py-28">
      <Reveal className="text-center">
        <Eyebrow>70+ Events on File</Eyebrow>
        <h2 className="text-gold mt-4 font-display text-4xl font-bold sm:text-5xl">CHOOSE YOUR CASE</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Register for multiple events freely. Fill in your candidate details once, and claim spots across any case with single-click ease.</p>
      </Reveal>

      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {eventFilters.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition ${
                active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      {filter === "Basic Registration (BR)" ? (
        <p className="mx-auto mt-12 max-w-xl rounded-2xl border border-border bg-card p-8 text-center leading-relaxed text-muted-foreground">
          Basic Registration (BR) is your pass to the pronites — Opening Night, Star Night and Pro Night — not an event slot.{" "}
          <a href="#register" className="font-semibold text-primary">See Basic Registration (BR) →</a>
        </p>
      ) : (
        <>
          <p className="mt-10 text-center text-xs tracking-[0.3em] text-muted-foreground uppercase">
            {shown.length} of {events.length} cases listed
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((e) => (
              <article key={e.title} className="group overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/60">
                <div className="relative overflow-hidden">
                  <img src={e.img} alt={e.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-linear-to-t from-overlay via-overlay/25 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-background/75 px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.2em] text-primary backdrop-blur-sm">
                    Nº {String(e.n).padStart(2, "0")}/{events.length}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full border border-primary/40 bg-overlay/70 px-2.5 py-1 text-[10px] font-semibold tracking-[0.18em] text-foreground/90 uppercase backdrop-blur-sm">
                    {e.cat}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg leading-snug font-bold">{e.emoji} {e.title}</h3>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <a href="#faq" className="rounded-full border border-border px-4 py-2 text-[11px] font-semibold tracking-[0.15em] uppercase transition hover:border-primary hover:text-primary">Guidelines</a>
                    <a href="#register" className="rounded-full bg-primary px-4 py-2 text-[11px] font-semibold tracking-[0.15em] uppercase text-primary-foreground transition hover:bg-primary-glow">Sign in to register</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Gallery() {
  const [paused, setPaused] = useState(false);
  const Row = ({ imgs, reverse }: { imgs: string[]; reverse?: boolean }) => (
    <div className="overflow-hidden">
      <div className={`marquee flex w-max gap-4 ${reverse ? "reverse" : ""} ${paused ? "paused" : ""}`}>
        {[...imgs, ...imgs].map((src, i) => (
          <img key={i} src={src} alt="" loading="lazy" className="h-52 w-72 shrink-0 rounded-2xl object-cover sm:h-64 sm:w-96" />
        ))}
      </div>
    </div>
  );
  return (
    <section id="gallery" className="py-24">
      <div className="mx-auto mb-12 flex max-w-6xl items-end justify-between gap-4 px-5">
        <div>
          <Eyebrow>Moments Worth Reliving</Eyebrow>
          <h2 className="text-gold mt-4 font-display text-4xl font-bold sm:text-5xl">GALLERY</h2>
        </div>
        <button type="button" onClick={() => setPaused((p) => !p)} className="shrink-0 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition hover:border-primary hover:text-primary">
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <div className="space-y-4">
        <Row imgs={galleryRowA} />
        <Row imgs={galleryRowB} reverse />
      </div>
    </section>
  );
}

function Sponsors() {
  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-24 md:grid-cols-2">
      <Reveal className="rounded-3xl border border-border bg-card p-8 text-center">
        <Eyebrow>Presented By</Eyebrow>
        <h2 className="mt-3 font-display text-3xl font-bold">TITLE SPONSOR</h2>
        <p className="mt-2 text-sm text-muted-foreground">Proudly presented by Jeevandan Health — Cerebrexia '26, The Crowned Diagnosis</p>
        <img src={images.titleSponsor} alt="Cerebrexia '26 Official Title Sponsor — Jeevandan Health" loading="lazy" className="mx-auto mt-6 max-h-64 rounded-xl object-contain" />
        <a href="https://jeevandanhealth.org/" target="_blank" rel="noreferrer" className="mt-6 inline-block font-semibold text-primary">Click here →</a>
      </Reveal>
      <Reveal className="rounded-3xl border border-border bg-card p-8 text-center">
        <Eyebrow>Powered By</Eyebrow>
        <h2 className="mt-3 font-display text-3xl font-bold">POWER SPONSOR</h2>
        <p className="mt-2 text-sm text-muted-foreground">Proudly supporting Cerebrexia '26 — The Crowned Diagnosis</p>
        <img src={images.powerSponsor} alt="Cerebrexia '26 Official Power Sponsor" loading="lazy" className="mx-auto mt-6 max-h-64 rounded-xl object-contain" />
      </Reveal>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-4xl px-5 py-24">
      <h2 className="text-gold text-center font-display text-3xl font-bold sm:text-5xl">GOT QUESTIONS? WE HAVE ANSWERS.</h2>
      <p className="mt-4 text-center text-muted-foreground">Clear answers for planning your arrival, participation and three-day experience.</p>
      <div className="mt-12 divide-y divide-border border-y border-border">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-5 py-6 text-left">
                <span className="font-display text-sm text-primary">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="min-w-0 font-semibold">{f.q}</h3>
                <span className={`text-2xl text-primary transition-transform ${isOpen ? "rotate-45" : ""}`}>+</span>
              </button>
              {isOpen && <p className="pb-6 pl-12 leading-relaxed text-muted-foreground">{f.a}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="relative overflow-hidden px-5 py-28 text-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--accent),transparent_70%)]" />
      <div className="relative">
        <Eyebrow>IGIMS's Biggest Annual Fest</Eyebrow>
        <h2 className="text-gold mt-4 font-display text-[11vw] font-black sm:text-7xl">CEREBREXIA'26</h2>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">Four days. Six courts of competition. One crowned verdict — and you're in it. Register, compete, and write yourself into the story.</p>
        <a href="#register" className="glow mt-10 inline-block rounded-full bg-primary px-8 py-4 font-display text-sm font-bold tracking-widest text-primary-foreground transition hover:bg-primary-glow">REGISTER NOW</a>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Loader />
      <Header />
      <main>
        <Hero /><Lore /><Access /><Stats /><Cases /><Gallery /><Sponsors /><Faq /><Closing />
      </main>
      <footer className="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground">
        © 2026 Cerebrexia · IGIMS Patna · December 18–20, 2026
      </footer>
    </div>
  );
}
