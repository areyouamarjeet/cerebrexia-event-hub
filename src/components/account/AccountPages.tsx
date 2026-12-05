import { useServerFn } from "@tanstack/react-start";
import { syncRegistrationToFirebase } from "@/lib/firebase-sync.functions";
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BadgePercent, Check, Clock, LogOut, Minus, Plus, ShieldCheck, Ticket, Trophy, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccountDetails } from "./AccountContext";
import { BASIC_REGISTRATION_FEE, MAX_GROUP_PAID_QUANTITY, promoPercent, quoteRegistration, quoteWithPromo, registrationStatus } from "./registration";
import { RegisterPanel, detailsSchema } from "@/components/site/RegisterPanel";
import { pronites } from "@/components/site/content";

const formatFee = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const fee = formatFee(BASIC_REGISTRATION_FEE);

export function Dashboard() {
  const account = useAccountDetails();
  const [editing, setEditing] = useState(false);
  if (!account.ready) return <Loading />;
  if (!account.user) return <section className="mx-auto max-w-6xl px-5 py-16"><PageHeading title="MY DASHBOARD" /><RegisterPanel /></section>;
  if (account.isPending) return <Loading />;
  if (account.error || !account.data) return <Retry onClick={() => void account.refetch()} />;
  const { profile, credentials } = account.data;
  const complete = detailsSchema.safeParse(profile).success;
  return <section className="mx-auto max-w-6xl px-5 py-16">
    <div className="flex flex-wrap items-start justify-between gap-5">
      <div><PageHeading title="MY DASHBOARD" /><p className="mt-3 break-all text-sm text-muted-foreground">{account.user.email}</p><p className="mt-2 font-mono text-sm text-primary">User ID · {credentials.user_code}</p></div>
      <Button variant="outline" onClick={() => supabase.auth.signOut()}><LogOut />Sign out</Button>
    </div>
    <div className="mt-10 grid gap-6 md:grid-cols-2">
      <article className="cyber-panel p-6">
        <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><UserRound className="text-primary" /><div><h2 className="font-semibold">{profile.full_name || "Your profile"}</h2><p className="text-sm text-muted-foreground">{profile.college || "Details incomplete"}</p></div></div><Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>{editing ? "Close" : "Edit"}</Button></div>
        <dl className="mt-6 divide-y divide-border">{[["College", profile.college], ["Location", profile.location], ["Phone", profile.mobile], ["Email", profile.email]].map(([label, value]) => <div key={label} className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 py-3 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="break-words text-right">{value || "—"}</dd></div>)}</dl>
      </article>
      <article className="cyber-panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="flex items-center gap-2 font-semibold"><Ticket className="text-primary" />PRONITES PASS</h2><span className="flex items-center gap-1 text-xs text-primary"><Clock className="size-3" />{registrationStatus(credentials.br_code)}</span></div>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Single pass · Opening Night, Star Night and Pro Night</p>
        <p className="mt-5 font-display text-3xl font-bold text-primary">{fee}</p>
        <p className="mt-4 font-mono text-sm">BR ID · {credentials.br_code || "Not issued yet"}</p>
        <p className="mt-3 text-sm text-muted-foreground">{credentials.br_code ? "Your registration is recorded. Payment collection is not open; your entry pass is not active yet." : "Complete Basic Registration to receive your BR ID."}</p>
        <Button asChild className="mt-6"><Link to="/basic-registration">{credentials.br_code ? "View Basic Registration" : "Basic Registration"}<ArrowRight /></Link></Button>
      </article>
    </div>
    {(editing || !complete) && <RegisterPanel startEditing />}
    <section className="mt-12 border-y border-border py-8">
      <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="flex items-center gap-3 font-display text-xl font-bold"><Trophy className="text-primary" />MY EVENTS</h2><Button asChild variant="outline"><Link to="/events">Explore events<ArrowRight /></Link></Button></div>
      <p className="mt-6 text-sm text-muted-foreground">Event enrolment is not open yet. Browse the events and their guidelines.</p>
    </section>
  </section>;
}

export function BasicRegistration() {
  const account = useAccountDetails();
  const client = useQueryClient();
  const syncToFirebase = useServerFn(syncRegistrationToFirebase);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const quote = quoteRegistration(quantity);
  const pricing = quoteWithPromo(quote, appliedPromo ?? undefined);

  async function register() {
    setBusy(true); setError(null);
    try {
      const result = await supabase.rpc("request_basic_registration", {});
      if (result.error) throw result.error;
      void syncToFirebase().catch(() => undefined);
      await client.invalidateQueries({ queryKey: ["festival-account"] });
    } catch { setError("Couldn't submit your registration. Check your profile details and try again."); }
    finally { setBusy(false); }
  }

  function applyPromo(event: FormEvent) {
    event.preventDefault();
    const percent = promoPercent(promoInput);
    if (percent === null) {
      setAppliedPromo(null);
      setPromoError("That promo code isn't valid. Check the spelling and try again.");
      return;
    }
    setAppliedPromo(promoInput.trim().toUpperCase());
    setPromoError(null);
  }

  const complete = account.data && detailsSchema.safeParse(account.data.profile).success;
  const brCode = account.data?.credentials.br_code;
  return <section className="mx-auto max-w-6xl px-5 py-16">
    <PageHeading title="BASIC REGISTRATION" /><p className="mt-4 text-muted-foreground">Your three-night Cerebrexia pass.</p>
    <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div><h2 className="font-display text-2xl font-bold">THREE NIGHTS. ONE PASS.</h2><div className="mt-6 space-y-5">{pronites.map(n => <div key={n.tag} className="flex items-center gap-4 border-b border-border pb-5"><img src={n.img} alt={n.act} className="h-20 w-24 rounded-lg object-cover" /><div><p className="text-xs text-primary">{n.date}</p><h3 className="mt-1 font-semibold">{n.tag}</h3><p className="mt-1 text-sm text-muted-foreground">{n.act}</p></div></div>)}</div><p className="mt-6 text-sm text-muted-foreground">Competitions and accommodation are separate. Pronite entry requires a paid, active pass and a valid identity card.</p></div>
      <article className="cyber-panel glow self-start p-6 sm:p-8">
        <Ticket className="size-8 text-primary" /><h2 className="mt-5 font-display text-2xl font-bold">CHOOSE YOUR BR QUANTITY</h2><p className="mt-4 text-4xl font-bold text-primary">{fee}<span className="ml-2 text-sm font-normal text-muted-foreground">per paid BR</span></p>
        <p className="mt-5 flex items-center gap-2 text-sm"><Check className="size-4 text-primary" />Opening Night, Star Night &amp; Pro Night</p>
        <div className="mt-7 rounded-sm border border-accent/40 bg-accent/5 p-4">
          <p className="font-display text-sm font-bold text-accent">9 PAID BR = 1 EXTRA BR FREE</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">The offer repeats automatically: 18 paid BR = 2 free, 27 paid BR = 3 free.</p>
          <div className="mt-4 flex items-center gap-3">
            <Button type="button" variant="outline" size="icon" aria-label="Remove one paid BR" disabled={quantity <= 1} onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus /></Button>
            <label className="flex-1 text-center"><span className="sr-only">Number of paid Basic Registrations</span><input aria-label="Number of paid Basic Registrations" type="number" min={1} max={MAX_GROUP_PAID_QUANTITY} value={quantity} onChange={event => { const value = event.target.valueAsNumber; if (Number.isInteger(value) && value >= 1 && value <= MAX_GROUP_PAID_QUANTITY) setQuantity(value); }} className="w-full rounded-sm border border-border bg-background/70 px-3 py-2 text-center font-mono text-lg outline-hidden focus:border-primary" /></label>
            <Button type="button" variant="outline" size="icon" aria-label="Add one paid BR" disabled={quantity >= MAX_GROUP_PAID_QUANTITY} onClick={() => setQuantity(q => Math.min(MAX_GROUP_PAID_QUANTITY, q + 1))}><Plus /></Button>
          </div>
          <p className="mt-3 text-center text-sm text-primary">{quote.totalQuantity} BR total · {quote.paidQuantity} paid + {quote.freeQuantity} free</p>
        </div>
        <form onSubmit={applyPromo} className="mt-6">
          <label htmlFor="br-promo" className="flex items-center gap-2 text-sm font-semibold"><BadgePercent className="size-4 text-accent" />Have a promo code?</label>
          <div className="mt-2 flex gap-2"><input id="br-promo" value={promoInput} onChange={event => setPromoInput(event.target.value)} placeholder="Enter code" autoComplete="off" className="min-w-0 flex-1 rounded-sm border border-border bg-background/70 px-4 py-2.5 font-mono text-sm uppercase outline-hidden focus:border-primary" /><Button type="submit" variant="outline">Apply</Button></div>
          {promoError && <p role="alert" className="mt-2 text-xs text-destructive">{promoError}</p>}
          {appliedPromo && <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-primary"><span>{appliedPromo} applied · {pricing.promoPercent}% off</span><button type="button" className="underline underline-offset-4" onClick={() => { setAppliedPromo(null); setPromoInput(""); }}>Remove</button></p>}
        </form>
        <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{quote.totalQuantity} BR at {fee}</dt><dd>{formatFee(quote.subtotal)}</dd></div>
          {quote.groupDiscount > 0 && <div className="flex justify-between gap-4 text-primary"><dt>9+1 group saving</dt><dd>−{formatFee(quote.groupDiscount)}</dd></div>}
          {pricing.promoDiscount > 0 && <div className="flex justify-between gap-4 text-primary"><dt>Promo saving</dt><dd>−{formatFee(pricing.promoDiscount)}</dd></div>}
          <div className="flex items-end justify-between gap-4 border-t border-border pt-4"><dt className="font-semibold">Total payable</dt><dd className="font-display text-2xl font-bold text-primary">{formatFee(pricing.total)}</dd></div>
        </dl>
        <div className="mt-6 flex gap-3 rounded-sm border border-border bg-background/40 p-4"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-sm font-semibold">Secure online payment</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Available cards and local payment methods will be shown at checkout.</p></div></div>
        {!account.ready || (account.user && account.isPending) ? <p className="mt-6 text-sm">Loading your details…</p> : !account.user ? <Button asChild className="mt-6 w-full"><Link to="/register">Sign in to register<ArrowRight /></Link></Button> : account.error ? <div className="mt-6"><Retry onClick={() => void account.refetch()} /></div> : !complete ? <><p className="mt-6 text-sm text-muted-foreground">Complete your name, college, location and mobile number first.</p><Button asChild className="mt-5 w-full"><Link to="/register">Complete profile<ArrowRight /></Link></Button></> : brCode ? <><p className="mt-6 text-xs text-primary">REGISTRATION RECORDED · PAYMENT PENDING</p><p className="mt-3 break-all font-mono text-lg">{brCode}</p><p className="mt-2 font-mono text-xs text-muted-foreground">User ID: {account.data?.credentials.user_code}</p><Button asChild variant="outline" className="mt-6 w-full"><Link to="/dashboard">My dashboard<ArrowRight /></Link></Button></> : quantity === 1 ? <Button onClick={register} disabled={busy} className="mt-6 w-full">{busy ? "Submitting…" : "Submit Basic Registration"}<ArrowRight /></Button> : null}
        {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Single registration can still issue your BR ID before payment. Online group checkout is being connected; no pass becomes active until verified payment.</p>
        <Button disabled variant="outline" className="mt-4 w-full">Online payment setup in progress</Button>
      </article>
    </div>
  </section>;
}

function PageHeading({ title }: { title: string }) { return <><p className="text-[10px] font-semibold tracking-[0.28em] text-accent uppercase">CEREBREXIA '27 · IGIMS PATNA</p><h1 className="text-cyber mt-3 font-display text-3xl font-bold sm:text-4xl">{title}</h1></>; }
function Loading() { return <p className="mx-auto max-w-6xl px-5 py-16 text-muted-foreground">Loading your account…</p>; }
function Retry({ onClick }: { onClick: () => void }) { return <div className="px-5 py-10"><p role="alert">Your account details couldn't load.</p><Button className="mt-4" onClick={onClick}>Try again</Button></div>; }
