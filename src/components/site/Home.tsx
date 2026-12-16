import { VideoBackground } from "./VideoBackground";
import { BrainGallery } from "./BrainGallery";
import { NeuronsTeaser } from "@/components/neurons/NeuronPages";
import { useFestivalConfig } from "./FestivalConfigContext";
import { Link } from "@tanstack/react-router";
import eventCrown from "@/assets/event-crown-frame.svg.asset.json";
import heroVideo from "@/assets/videos/cerebrexia-hero-loop.mp4.asset.json";
import heroPoster from "@/assets/videos/cerebrexia-hero-poster.jpg.asset.json";
import eventBase from "@/assets/event-base-theme.svg.asset.json";
import eventTitle from "@/assets/event-title-theme.svg.asset.json";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ChevronDown, Menu, X } from "lucide-react";
import { useAccount } from "@/components/account/AccountContext";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { RegisterPanel } from "./RegisterPanel";
import { AccommodationRegistration, EventRegistrationDialog } from "@/components/account/FestivalRegistration";
import { guidelines, type GuidelineBlock } from "./guidelines";
import { pronites, about, accommodation, contact, policies, eventFilters, events, type EventFilter, faqs, images, stats } from "./content";

const nav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/events", label: "Events" },
  { to: "/pronites", label: "Pronites" },
  { to: "/accommodation", label: "Stay" },
  { to: "/gallery", label: "Gallery" },
] as const;
const moreNav = [
  { to: "/rewards", label: "Rewards" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/creators", label: "Creators" },
  { to: "/sponsors", label: "Sponsors" },
  { to: "/faq", label: "FAQ" },
  { to: "/contact", label: "Contact" },
  { to: "/policies", label: "Policies" },
] as const;

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="inline-flex flex-wrap items-center gap-3 font-sans text-[10px] font-semibold tracking-[0.32em] text-accent uppercase"><span aria-hidden className="h-px w-6 bg-accent/70" />{children}</p>;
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
  const [ready, setReady] = useState(false);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    const fallback = window.setTimeout(() => setReady(true), 1800);
    return () => window.clearTimeout(fallback);
  }, []);
  if (finished) return null;
  return (
    <div aria-hidden data-opening-transition className={`pointer-events-none fixed inset-0 z-[60] flex flex-col items-center justify-center gap-8 bg-background ${ready ? "loader-fade" : ""}`} onAnimationEnd={(event) => { if (event.target === event.currentTarget) setFinished(true); }}>
      <div className="royal-ring relative size-48 rounded-full sm:size-60">
        <div className="animate-orbit absolute -inset-4 rounded-full border border-dashed border-primary/40" />
        <img data-opening-old src={images.oldLogo} alt="" className={`logo-old-red absolute inset-0 size-full rounded-full object-cover ${ready ? "logo-old-transition" : ""}`} />
        <img data-opening-new src={images.logo} alt="" onLoad={() => setReady(true)} onError={() => setReady(true)} className={`absolute inset-0 size-full rounded-full object-contain p-2 ${ready ? "logo-new-transition" : "opacity-0"}`} />
      </div>
      <img src={images.wordmark} alt="" className="brand-wordmark h-auto w-72 max-w-[80vw]" />
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAccount();
  const more = <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" className="text-muted-foreground">More<ChevronDown /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="z-[70] w-44">{moreNav.map(n => <DropdownMenuItem key={n.to} asChild><Link to={n.to} onClick={() => setOpen(false)} activeProps={{ className: "text-primary" }}>{n.label}</Link></DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/80 shadow-lg shadow-background/30 backdrop-blur-xl before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-r before:from-transparent before:via-primary before:to-transparent">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link to="/" aria-label="Cerebrexia '27 home" className="flex min-w-0 shrink-0 items-center gap-2">
          <img src={images.logo} alt="Cerebrexia Logo" className="royal-ring h-10 w-10 rounded-full bg-overlay object-contain p-0.5" />
          <img src={images.wordmark} alt="Cerebrexia '27" className="brand-wordmark hidden h-auto w-40 sm:block" />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {nav.map(n => <Button asChild variant="ghost" key={n.to} className="px-3 text-muted-foreground"><Link to={n.to} activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>{n.label}</Link></Button>)}
          {more}
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild><Link to={user ? "/dashboard" : "/register"}>{user ? "Dashboard" : "Register"}</Link></Button>
          <Button variant="outline" size="icon" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} className="xl:hidden">{open ? <X /> : <Menu />}</Button>
        </div>
      </div>
      {open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="max-h-[70dvh] overflow-y-auto border-t border-border bg-background px-5 py-3 xl:hidden"><div className="grid grid-cols-2 gap-1">{nav.map(n => <Button asChild variant="ghost" key={n.to} className="justify-start"><Link to={n.to} onClick={() => setOpen(false)} activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>{n.label}</Link></Button>)}<div>{more}</div><Button asChild variant="ghost" className="justify-start"><Link to="/basic-registration" onClick={() => setOpen(false)}>Basic Registration</Link></Button></div></nav>}
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative flex min-h-[92svh] items-end justify-center overflow-hidden px-5 pb-16 text-center sm:pb-20">
      <video autoPlay muted loop playsInline preload="auto" poster={heroPoster.url} aria-hidden className="hero-video absolute inset-0 h-full w-full object-cover object-center">
        <source src={heroVideo.url} type="video/mp4" />
      </video>
      <div className="hero-vignette absolute inset-0" />
      <div aria-hidden className="absolute inset-x-0 top-16 mx-auto h-px max-w-7xl bg-linear-to-r from-transparent via-primary/60 to-transparent" />
      <p aria-hidden className="absolute left-5 top-1/2 hidden -translate-y-1/2 -rotate-90 text-[9px] tracking-[0.4em] text-primary/70 uppercase lg:block">Neural Festival · IGIMS Patna</p>
      <p aria-hidden className="absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-90 text-[9px] tracking-[0.4em] text-accent/80 uppercase lg:block">Dates revealing soon</p>
      <div className="relative w-full max-w-7xl pt-32">
        <div className="mx-auto inline-flex items-center gap-3 border border-accent/40 bg-overlay/45 px-4 py-2 backdrop-blur-md">
          <span className="size-1.5 animate-pulse rounded-full bg-primary shadow-[0_0_12px_var(--color-primary)]" />
          <p className="text-[9px] font-semibold tracking-[0.28em] text-accent uppercase sm:text-[10px]">The Neural Awakening · 11th Edition</p>
        </div>
        <h1 className="mx-auto mt-5 max-w-4xl"><img src={images.wordmark} alt="Cerebrexia '27" className="brand-wordmark h-auto w-full" /></h1>
        <p className="mt-3 text-[10px] font-medium tracking-[0.28em] text-foreground/85 uppercase sm:text-xs sm:tracking-[0.38em]">India's Biggest Medical College Cultural &amp; Sports Festival</p>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-foreground/75 sm:text-base">A month of competition. Four pronite nights. One incredible story — and you're in it. Scan the mind. Wake the legend.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="glow"><Link to="/events">Explore the arena</Link></Button>
          <Button asChild size="lg" variant="outline" className="bg-overlay/45 backdrop-blur-md"><Link to="/basic-registration">Basic Registration</Link></Button>
        </div>
        <a href="#lore" aria-label="Read the lore" className="mt-10 inline-flex flex-col items-center gap-2 text-[9px] tracking-[0.4em] text-muted-foreground uppercase">
          Neural link active <span className="h-8 w-px animate-pulse bg-linear-to-b from-primary to-transparent" />
        </a>
      </div>
    </section>
  );
}

export function Lore() {
  return (
    <section id="lore" className="mx-auto max-w-6xl px-5 py-28">
      <div className="grid items-center gap-14 md:grid-cols-2">
        <Reveal>
          <Eyebrow>The Lore</Eyebrow>
          <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-5xl">THE NEURAL AWAKENING</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">Last year, the Crowned Intellect watched in silence, judging composure under the brightest lights.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">This year, she awakens.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">Deep inside the cortex of IGIMS, a signal has fired — one neuron, then a thousand, then a storm. The X-ray shows what the eye cannot: every memory, every stage, every roar of the crowd stored in her mind, waiting to be recalled.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">For four nights, the scanners switch on. Every performer is a pulse. Every winner is a spark. Every crowd is a current racing through her veins.</p>
          <p className="mt-4 leading-relaxed text-muted-foreground">She no longer watches. She remembers. And this December, she wants new memories.</p>
          <p className="mt-6 font-semibold leading-relaxed text-primary">Cerebrexia '27 — the 11th edition. Be the signal she never forgets.</p>
        </Reveal>
        <Reveal>
          <div className="cyber-panel glow p-8 text-center">
            <div className="royal-ring relative mx-auto size-56 overflow-hidden rounded-full">
              <img src={images.cyberHero} alt="The Crowned Intellect" loading="lazy" className="h-full w-full object-cover" />
            </div>
            <p className="mt-6 text-xs tracking-[0.3em] text-muted-foreground uppercase">The Presiding Figure</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-primary">THE CROWNED INTELLECT</h3>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">Part diagnosis, part decree. The Crowned Intellect presides over Cerebrexia the way a senior clinician reads a chart — missing nothing, rushing nothing. Every category, from the debate floor to the football pitch, unfolds under its watch. Step into any of the 70+ events and you step into its court.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Access({ showRegistration = true }: { showRegistration?: boolean }) {
  const cards = [
    { tag: "70+ Competitions", sub: "All events", title: "EXPLORE EVENTS", body: "Compete across Sports, Cultural, Dance, Music, Literary and Fine Arts arenas.", cta: "Explore Events →", to: "/events" },
    { tag: "Pronites Only", sub: "Single & Group Basic Registration (BR)", title: "BASIC REGISTRATION (BR)", body: "Pronites only. Register individually or as a group with 9+1 group savings (1 free per 9 paid BR) at checkout.", cta: "Basic Registration (BR) →", to: "/basic-registration" },
  ] as const;
  return (
    <section id="register" className="mx-auto max-w-6xl px-5 py-24 text-center">
      <Reveal>
        <Eyebrow>Official Registration</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-5xl">CHOOSE YOUR ACCESS</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Compete across 70+ sports and cultural events, or secure access to star pronites with Basic Registration (BR).</p>
      </Reveal>
      {showRegistration && <RegisterPanel />}
      <div className="mt-14 grid gap-6 text-left md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.title}>
            <div className="cyber-panel group h-full p-8 transition duration-500 hover:-translate-y-1 hover:border-primary/70 hover:glow">
              <div className="flex flex-col items-start gap-2 text-xs">
                <span className="rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground">{c.tag}</span>
                <span className="block text-muted-foreground">{c.sub}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold">{c.title}</h3>
              <p className="mt-3 text-muted-foreground">{c.body}</p>
              <Button asChild variant="link" className="mt-8 px-0"><Link to={c.to}>{c.cta}</Link></Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ordinalSuffix(n: number) {
  const t = n % 100;
  if (t >= 11 && t <= 13) return "th";
  return ["th", "st", "nd", "rd"][n % 10] ?? "th";
}

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  // Final value renders first (SSR / no-JS); the count-up only replays once the section scrolls into view.
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      setN(0);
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
  return <span ref={ref}>{n}{suffix === "ordinal" ? ordinalSuffix(n) : suffix}</span>;
}

export function Stats() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-secondary/20 px-5 py-24 text-center backdrop-blur-sm">
      <Eyebrow>Unleashing the fire within</Eyebrow>
      <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">One edition. Endless goosebumps.</h2>
      <div className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-10 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label}>
            <p className="text-cyber font-display text-5xl font-black sm:text-6xl"><Counter to={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 text-sm tracking-widest text-muted-foreground uppercase">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Cases() {
  const events = useFestivalConfig().events.filter(e => e.active);
  const [filter, setFilter] = useState<EventFilter>("All Cases");
  const numbered = events.map((e, i) => ({ ...e, n: i + 1 }));
  const shown = filter === "All Cases" ? numbered : numbered.filter((e) => e.cat === filter);
  const [open, setOpen] = useState<(typeof events)[number] | null>(null);
  const [registering, setRegistering] = useState<string | null>(null);

  return (
    <section id="events" className="mx-auto max-w-6xl px-5 py-28">
      <Reveal className="text-center">
        <Eyebrow>70+ Events on File</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-5xl">CHOOSE YOUR CASE</h2>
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
              className={`cyber-tab border px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition ${
                active ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-sm text-muted-foreground">Looking for pronite entry? <Link to="/basic-registration" className="font-semibold text-primary">Basic Registration (BR) pass →</Link></p>
      {(
        <>
          <p className="mt-10 text-center text-xs tracking-[0.3em] text-muted-foreground uppercase">
            {shown.length} cases listed · more being added
          </p>
          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-1 justify-items-center gap-x-8 gap-y-16 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {shown.map((e) => (
              <article key={e.title} className="event-frame group relative flex min-w-0 flex-col transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">
                <img src={eventCrown.url} alt="" aria-hidden className="event-crest" />
                <div className="event-photo-frame relative px-4 pb-6 pt-6">
                  <img src={e.img} alt={e.title} loading="lazy" className="event-photo aspect-[4/3] w-full object-cover" />
                </div>
                <div className="event-title-panel relative z-10 -mt-12 flex h-24 shrink-0 items-center justify-center px-5 pb-1 pt-6">
                  <img src={eventTitle.url} alt="" aria-hidden className="absolute inset-0 h-full w-full" />
                  <h3 className="relative text-center font-sans text-[13px] font-bold leading-snug text-event-ink">{e.title}</h3>
                </div>
                <div className="event-details relative -mt-6 flex flex-1 flex-col px-6 pb-5 pt-8">
                  <img src={eventBase.url} alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
                  <div className="relative grid grid-cols-2 gap-2">
                    <Button variant="outline" size="sm" onClick={() => setOpen(e)} aria-label={`View guidelines for ${e.title}`} className="event-action px-1 font-sans text-[9px] tracking-normal">Explore</Button>
                    <Button variant="outline" size="sm" onClick={() => setRegistering(e.title)} aria-label={`Register for ${e.title}`} className="event-action px-1 font-sans text-[9px] tracking-normal">Register</Button>
                  </div>
                  <div className="relative mt-3 flex items-center justify-between gap-2 rounded-sm bg-event-ink px-2 py-1.5 font-sans text-[9px] font-semibold uppercase text-event-surface"><span>{e.cat}</span><span>Case {String(e.n).padStart(2, "0")}</span></div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
      {open && <GuidelinesDialog event={open} onClose={() => setOpen(null)} />}
      {registering && <EventRegistrationDialog title={registering} onClose={() => setRegistering(null)} />}
    </section>
  );
}

function Block({ b }: { b: GuidelineBlock }) {
  switch (b.type) {
    case "h":
      return <h4 className="mt-6 mb-2 text-xs font-bold tracking-[0.2em] text-primary uppercase">{b.text}</h4>;
    case "tag":
      return <p className="mt-5 rounded-r-xl border-l-2 border-primary bg-primary/10 px-4 py-3 text-sm font-semibold">{b.text}</p>;
    case "ul":
    case "ol": {
      const L = b.type;
      return <L className={`mb-2 space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground ${L === "ol" ? "list-decimal" : "list-disc"}`}>{b.items.map((t, i) => <li key={i}>{t}</li>)}</L>;
    }
    default:
      return <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{b.text}</p>;
  }
}

function GuidelinesDialog({ event, onClose }: { event: (typeof events)[number]; onClose: () => void }) {
  const configured = useFestivalConfig().events.find(e => e.title === event.title)?.guidelines;
  const g = guidelines[event.title];
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (k: KeyboardEvent) => k.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-overlay/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={`${event.title} guidelines`} className="cyber-panel glow flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-muted-foreground uppercase">{event.cat} · Guidelines</p>
            <h3 className="mt-1 font-display text-xl font-bold">{event.emoji} {event.title}</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="shrink-0 rounded-full border border-border px-3 py-1 text-lg leading-none hover:border-primary hover:text-primary">×</button>
        </div>
        <div className="overflow-y-auto p-5">
          {configured ? <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{configured}</p> : g ? g.blocks.map((b, i) => <Block key={i} b={b} />) : <p className="text-sm text-muted-foreground">Guidelines for this event will be announced soon.</p>}
        </div>
      </div>
    </div>
  );
}

export function Gallery() {
  return <BrainGallery />;
}

export function Sponsors() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-24">
      <Reveal className="cyber-panel p-10 text-center">
        <Eyebrow>Sponsors &amp; Partners</Eyebrow>
        <h2 className="mt-3 font-display text-3xl font-bold">Sponsors revealing soon</h2>
        <p className="mt-4 text-muted-foreground">Interested in partnering with Cerebrexia '27? <Link to="/contact" className="font-semibold text-primary">Contact us</Link></p>
      </Reveal>
    </section>
  );
}

export function Faq() {
  const config = useFestivalConfig();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-4xl px-5 py-24">
      <h2 className="text-cyber text-center font-display text-3xl font-bold sm:text-5xl">GOT QUESTIONS? WE HAVE ANSWERS.</h2>
      <p className="mt-4 text-center text-muted-foreground">Clear answers for planning your arrival, participation and month-long festival experience.</p>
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
              {isOpen && <p className="pb-6 pl-12 leading-relaxed text-muted-foreground">{f.a.replaceAll("₹2,000", `₹${config.brFee.toLocaleString("en-IN")}`)}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="relative overflow-hidden px-5 py-28 text-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--secondary),transparent_70%)] opacity-70" />
      <div className="relative">
        <Eyebrow>IGIMS's Biggest Annual Fest</Eyebrow>
        <h2 className="mx-auto mt-4 max-w-2xl"><img src={images.wordmark} alt="Cerebrexia '27" loading="lazy" className="brand-wordmark h-auto w-full" /></h2>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">A month of competition. 70+ events. Four pronite nights. One crowned verdict — and you're in it. Register, compete, and write yourself into the story.</p>
        <Button asChild size="lg" className="glow mt-10"><Link to="/register">REGISTER NOW</Link></Button>
      </div>
    </section>
  );
}

export function SiteLayout({ children, loader = false }: { children: ReactNode; loader?: boolean }) {
  return (
    <div className="cyber-shell min-h-screen bg-background font-sans text-foreground">
      <VideoBackground />
      {loader && <Loader />}
      <Header />
      <main className={`relative z-[1] ${loader ? "" : "pt-16"}`}>{children}</main>
      <footer className="relative z-[1] border-t border-border bg-overlay/40 px-5 py-8 text-center text-xs tracking-[0.08em] text-muted-foreground">
        <div className="circuit-divider absolute inset-x-0 top-0" />
        © 2027 Cerebrexia · IGIMS Patna · Dates revealing soon · <Link to="/policies" className="text-accent">Policies</Link>
      </footer>
    </div>
  );
}

export function Home() {
  return (
    <SiteLayout loader>
      <Hero /><Lore /><Access showRegistration={false} /><Stats /><NeuronsTeaser /><Gallery /><Sponsors /><Closing />
    </SiteLayout>
  );
}

const card = "cyber-panel p-7";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <Eyebrow>The Host Campus</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-5xl">WHERE MEDICINE MEETS CULTURE</h2>
        <p className="mt-6 max-w-3xl leading-relaxed text-muted-foreground">{about.intro}</p>
        <p className="mt-4 font-display text-primary">A journey of talent, knowledge, creativity and celebration.</p>
      </Reveal>
      <div className="mt-12 grid gap-8 md:grid-cols-2">
        <Reveal className={card}>
          <h3 className="font-display text-xl font-bold">INSTITUTE AT A GLANCE</h3>
          <p className="text-sm text-muted-foreground">Indira Gandhi Institute of Medical Sciences (IGIMS), Patna</p>
          <dl className="mt-6 grid grid-cols-2 gap-5">
            {about.facts.map((f) => (
              <div key={f.label} className="min-w-0">
                <dt className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">{f.label}</dt>
                <dd className="mt-1 font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
          <a href="https://igims.org" target="_blank" rel="noreferrer" className="mt-6 inline-block font-semibold text-primary">Visit IGIMS.org ↗</a>
        </Reveal>
        <Reveal className={card}>
          <Eyebrow>Director's Message</Eyebrow>
          <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-5">
            <img src={about.directorPhoto} alt="Prof. (Dr.) Bindey Kumar, Director, IGIMS Patna" loading="lazy" className="h-28 w-24 rounded-xl border border-primary object-cover object-top" />
            <div className="min-w-0">
              <p className="text-sm leading-relaxed text-muted-foreground">"{about.message}"</p>
              <p className="mt-4 font-semibold">Prof. (Dr.) Bindey Kumar</p>
              <p className="text-sm text-primary">Director, IGIMS Patna</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Pronites() {
  return (
    <section id="pronites" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal className="text-center">
        <Eyebrow>The Headline Evenings</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-6xl">PRONITES</h2>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">Four pronite nights, one growing crescendo. Included with Basic Registration (BR) — artist names to be announced.</p>
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {pronites.map((n) => (
          <Reveal key={n.tag} className="cyber-panel overflow-hidden">
            <img src={n.img} alt={`${n.tag} crowd at a past Cerebrexia pronite`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div className="p-6">
              <p className="text-[11px] tracking-[0.25em] text-primary uppercase">{n.day} · {n.date}</p>
              <h3 className="mt-2 font-display text-2xl font-bold">{n.tag}</h3>
              <p className="text-sm font-semibold text-muted-foreground">{n.title} — {n.act}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{n.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Accommodation() {
  const config = useFestivalConfig();
  return (
    <section id="accommodation" className="mx-auto max-w-6xl px-5 py-24">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <Reveal>
          <Eyebrow>Staying on Campus · Dates revealing soon</Eyebrow>
          <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-6xl">ACCOMMODATION</h2>
          <p className="mt-4 max-w-xl text-muted-foreground">Stay on campus during Cerebrexia '27 (dates revealing soon) for just <strong className="text-foreground">₹{config.stayFee}/day</strong>. Safe, clean and furnished hostel rooms for boys and lodgings for girls right next to festival arenas.</p>
        </Reveal>
        <Reveal className="cyber-panel glow px-7 py-5">
          <p className="text-[11px] tracking-[0.2em] text-primary uppercase">Fixed Tariff · Boys & Girls</p>
          <p className="font-display text-3xl font-bold">₹{config.stayFee} <span className="font-sans text-sm text-muted-foreground">/ day</span></p>
          <p className="mt-2 max-w-56 text-xs text-muted-foreground">Per person, per night selected. Payment and refund terms are in our <Link to="/policies" className="text-accent underline">Policies</Link>.</p>
        </Reveal>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {([["Boys Hostel Rooms", accommodation.boys], ["Girls Lodgings", accommodation.girls]] as const).map(([t, list]) => (
          <Reveal key={t} className={card}>
            <h3 className="font-display text-xl font-bold text-primary">{t}</h3>
            <ul className="mt-4 list-none space-y-2 text-sm text-muted-foreground">{list.map((i) => <li key={i}>✦ {i}</li>)}</ul>
          </Reveal>
        ))}
      </div>
      <AccommodationRegistration />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Reveal className={card}>
          <h3 className="font-display text-xl font-bold">HOSTEL RULES</h3>
          <ul className="mt-4 list-none space-y-2 text-sm text-muted-foreground">{accommodation.rules.map((i) => <li key={i}>• {i}</li>)}</ul>
        </Reveal>
        <Reveal className={card}>
          <h3 className="font-display text-xl font-bold">NEED HELP?</h3>
          <p className="mt-2 text-sm text-muted-foreground">Reach out to the accommodation team using the contact numbers below.</p>
          <ul className="mt-4 space-y-3">
            {accommodation.contacts.map((c) => (
              <li key={c.phone} className="flex justify-between gap-4 text-sm"><span className="min-w-0">{c.name}<span className="block text-xs text-muted-foreground">{c.role}</span></span><a href={`tel:+91${c.phone}`} className="font-semibold text-primary">+91 {c.phone}</a></li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal className="text-center">
        <Eyebrow>Referral Desk</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-6xl">GET IN TOUCH</h2>
      </Reveal>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <Reveal className={card}>
          <p className="text-[11px] tracking-[0.2em] text-primary uppercase">Email</p>
          <a href={`mailto:${contact.email}`} className="mt-2 block break-all font-semibold">{contact.email}</a>
        </Reveal>
        <Reveal className={card}>
          <p className="text-[11px] tracking-[0.2em] text-primary uppercase">WhatsApp Support</p>
          {contact.whatsapp.map((w) => (
            <a key={w.phone} href={`https://wa.me/${w.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="mt-2 block font-semibold">{w.name}: {w.phone}</a>
          ))}
        </Reveal>
        <Reveal className={card}>
          <p className="text-[11px] tracking-[0.2em] text-primary uppercase">Venue</p>
          <p className="mt-2 font-semibold">{contact.address}</p>
          <a href="https://instagram.com/igimsfest" target="_blank" rel="noreferrer" className="mt-2 block text-sm text-primary">Instagram {contact.instagram}</a>
        </Reveal>
      </div>
    </section>
  );
}

export function Policies() {
  const config = useFestivalConfig();
  const [tab, setTab] = useState<string>(policies[0].id);
  const active = policies.find((p) => p.id === tab) ?? policies[0];
  return (
    <section id="policies" className="mx-auto max-w-5xl px-5 py-24">
      <Reveal className="text-center">
        <Eyebrow>Official Institutional Compliance</Eyebrow>
        <h2 className="text-cyber mt-4 font-display text-3xl font-bold sm:text-5xl">POLICIES & COMPLIANCE</h2>
      </Reveal>
      <div className="mt-10 flex flex-wrap justify-center gap-2">
        {policies.map((p) => (
          <button key={p.id} type="button" aria-pressed={tab === p.id} onClick={() => setTab(p.id)} className={`cyber-tab border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${tab === p.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>{p.title}</button>
        ))}
      </div>
      <div className={`${card} mt-8`}>
        <p className="text-[11px] tracking-[0.2em] text-primary uppercase">{active.tag} · Effective October 2027</p>
        <h3 className="mt-2 font-display text-2xl font-bold">{active.title}</h3>
        <ol className="mt-6 space-y-5">
          {active.points.map(([h, t], i) => (
            <li key={h}>
              <h4 className="font-semibold">{i + 1}. {h}</h4>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t.replaceAll("₹2,000", `₹${config.brFee.toLocaleString("en-IN")}`).replaceAll("₹150", `₹${config.stayFee}`)}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-xs text-muted-foreground">Payments secured by Razorpay Software Pvt. Ltd. · Queries: {contact.email}</p>
      </div>
    </section>
  );
}
