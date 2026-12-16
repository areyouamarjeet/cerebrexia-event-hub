import { Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Check, CreditCard, FileCheck, ShieldCheck, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useAccountDetails, useAccount } from "./AccountContext";
import { RegisterPanel, detailsSchema } from "@/components/site/RegisterPanel";
import { supabase } from "@/integrations/supabase/client";
import { bookingFeePaise, bookingInput, hasPaidBR, eventIncludedWithBR, formsForEvent, validateAnswers, validIdBytes, ID_BUCKET, ID_TYPES, MAX_ID_BYTES, STAY_DATES, type Answers, type EventForm, type FormField } from "@/lib/festival-registration";
import { startFestivalCheckout, confirmFestivalPayment, previewEventCode } from "@/lib/festival-bookings.functions";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import { useFestivalConfig } from "@/components/site/FestivalConfigContext";

const inputClass = "mt-2 w-full min-w-0 rounded-sm border border-border bg-background/70 px-3 py-2.5 text-sm outline-hidden focus:border-primary";
const money = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(paise / 100);

function initialAnswers(form: EventForm | undefined, profile: { full_name: string | null; email: string | null; college: string | null; location: string | null; mobile: string | null } | undefined) {
  const answers: Answers = {};
  for (const field of form?.fields ?? []) {
    if (field.type !== "short_text" || !profile) continue;
    const label = field.label.toLowerCase();
    if (label.includes("partner") || label.includes("number of") || label.includes("along with")) continue;
    if (label.includes("email")) answers[field.entry_id] = profile.email ?? "";
    else if (label.includes("contact")) answers[field.entry_id] = profile.mobile ?? "";
    else if (label.includes("institution") || label.includes("college")) answers[field.entry_id] = [profile.college, profile.location].filter(Boolean).join(", ");
    else if (label.includes("name")) answers[field.entry_id] = profile.full_name ?? "";
  }
  return answers;
}

function RegistrationForm({ kind, slug, form }: { kind: "event" | "accommodation"; slug: string; form?: EventForm }) {
  const config = useFestivalConfig();
  const account = useAccountDetails();
  const client = useQueryClient();
  const start = useServerFn(startFestivalCheckout);
  const confirm = useServerFn(confirmFestivalPayment);
  const [answers, setAnswers] = useState<Answers>({ lodging: "BOYS", dates: [] });
  const [orderId, setOrderId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewCode = useServerFn(previewEventCode);
  const [codeInput, setCodeInput] = useState("");
  const [applied, setApplied] = useState<{ code: string; discountPaise: number } | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  useEffect(() => {
    if (kind === "event") setAnswers(initialAnswers(form, account.data?.profile));
    setOrderId(null); setMessage(null); setError(null); setApplied(null); setCodeError(null);
  }, [slug, kind, form, account.data?.profile]);
  function change(key: string, value: string | string[]) { setAnswers(current => ({ ...current, [key]: value })); setOrderId(null); setMessage(null); setApplied(null); }
  let total: number | null = null;
  const includedWithBR = kind === "event" && hasPaidBR(account.data?.orders ?? [], account.data?.credentials) && eventIncludedWithBR(slug, config);
  try { total = bookingFeePaise(kind, slug, answers, includedWithBR, config); } catch { /* Await required pricing selections. */ }
  const payable = total === null ? null : total - (applied?.discountPaise ?? 0);
  async function applyCode() {
    if (!total || !codeInput.trim()) return;
    setBusy(true); setCodeError(null);
    try {
      const result = await previewCode({ data: { code: codeInput, amountPaise: total } });
      if (!result.valid) { setApplied(null); setCodeError(result.error); }
      else { setApplied({ code: result.code, discountPaise: result.discountPaise }); setOrderId(null); }
    } catch { setApplied(null); setCodeError("Code could not be checked. Try again."); }
    finally { setBusy(false); }
  }
  async function upload(field: FormField, file: File | undefined) {
    if (!file || !account.user) return;
    setUploading(field.entry_id); setError(null);
    try {
      if (file.size > MAX_ID_BYTES || !ID_TYPES.includes(file.type) || !validIdBytes(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) throw new Error("Choose a JPG, PNG, WebP or PDF under 5 MB");
      const extension = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1];
      const path = `${account.user.id}/${crypto.randomUUID()}.${extension}`;
      const result = await supabase.storage.from(ID_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
      if (result.error) throw new Error("Your ID could not upload. Please try again.");
      change(field.entry_id, path);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Upload failed"); }
    finally { setUploading(null); }
  }
  async function checkPayment(id: string) {
    setBusy(true); setError(null);
    try {
      const result = await confirm({ data: { orderId: id } });
      if (result.status === "error") throw new Error(result.error);
      setMessage(result.status === "confirmed" ? "Your free registration is confirmed." : result.status === "paid" ? "Payment verified. Your registration is confirmed." : "Payment is still pending. If you paid, check again shortly.");
      await client.invalidateQueries({ queryKey: ["festival-bookings"] });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Payment could not be checked"); }
    finally { setBusy(false); }
  }
  async function pay(event: FormEvent) {
    event.preventDefault(); setError(null); setMessage(null);
    if (!account.user) return;
    try {
      validateAnswers(kind, slug, answers, config);
      const id = orderId ?? crypto.randomUUID();
      const data = bookingInput.parse({ orderId: id, kind, slug, answers, ...(applied ? { promoCode: applied.code } : {}) });
      setBusy(true); setOrderId(id);
      const result = await start({ data });
      if (result.status === "error") throw new Error(result.error);
      if (result.status === "paid" || result.status === "confirmed") { await checkPayment(id); return; }
      await client.invalidateQueries({ queryKey: ["festival-bookings"] });
      await openRazorpayCheckout({ key: result.keyId, order_id: result.rzpOrderId, amount: result.amount, currency: result.currency, name: "Cerebrexia '27", description: form?.title ?? "Campus accommodation", prefill: { name: account.data?.profile.full_name ?? "", email: account.user.email ?? "", contact: account.data?.profile.mobile ?? "" }, handler: () => { void checkPayment(id); }, modal: { ondismiss: () => { void checkPayment(id); } } }, setError);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Checkout could not open"); }
    finally { setBusy(false); }
  }
  if (account.ready && !account.user && kind === "accommodation") return <div className="py-8"><p className="text-muted-foreground">Log in to book your stay.</p><Button asChild className="mt-4"><Link to="/register">Log in to book your stay</Link></Button></div>;
  if (!account.ready || (account.user && account.isPending)) return <p className="py-8 text-muted-foreground">Loading your details…</p>;
  if (!account.user || (account.data && !detailsSchema.safeParse(account.data.profile).success)) return <RegisterPanel />;
  if (account.error || !account.data) return <Button variant="outline" onClick={() => void account.refetch()}>Reload your account</Button>;
  const hasBR = account.data.passes.some(p => p.status === "active");
  function renderField(field: FormField) {
    const value = answers[field.entry_id];
    const label = <span className="text-sm font-semibold">{field.label.trim()}{field.required && <span className="ml-1 text-accent">*</span>}</span>;
    if (field.type === "file_upload") return <div key={field.entry_id}>{label}<label className="mt-2 flex cursor-pointer items-center gap-3 rounded-sm border border-dashed border-primary/50 bg-primary/5 p-4"><Upload className="size-5 text-primary" /><span className="text-sm">{uploading === field.entry_id ? "Uploading…" : value ? "Replace ID (image / PDF)" : "Choose file (image / PDF)"}</span><input className="sr-only" type="file" aria-label={field.label.trim()} accept="image/jpeg,image/png,image/webp,application/pdf" disabled={Boolean(uploading) || busy} onChange={e => void upload(field, e.target.files?.[0])} /></label>{value && <p className="mt-2 flex items-center gap-2 text-xs text-primary"><FileCheck className="size-4" />ID uploaded privately</p>}<p className="mt-2 text-xs text-muted-foreground">JPG, PNG, WebP or PDF · Up to 5 MB</p></div>;
    if (field.type === "paragraph") return <label key={field.entry_id} className="block">{label}<textarea className={inputClass} rows={4} value={typeof value === "string" ? value : ""} maxLength={1000} onChange={e => change(field.entry_id, e.target.value)} /></label>;
    if (field.type === "dropdown") return <label key={field.entry_id} className="block">{label}<select className={inputClass} value={typeof value === "string" ? value : ""} onChange={e => change(field.entry_id, e.target.value)}><option value="">Select</option>{field.options?.map(o => <option key={o}>{o}</option>)}</select></label>;
    if (field.options && ["radio", "checkbox"].includes(field.type)) return <fieldset key={field.entry_id}><legend>{label}</legend><div className="mt-2 flex flex-wrap gap-x-5 gap-y-3">{field.options.map(option => { const isCheckbox = field.type === "checkbox"; const checked = isCheckbox ? Array.isArray(value) && value.includes(option) : value === option; return <label key={option} className="flex items-start gap-2 text-sm"><input className="mt-1 accent-primary" type={isCheckbox ? "checkbox" : "radio"} name={field.entry_id} value={option} checked={checked} onChange={() => { if (!isCheckbox) change(field.entry_id, option); else { const current = Array.isArray(value) ? value : []; change(field.entry_id, checked ? current.filter(v => v !== option) : [...current, option]); } }} /><span>{option}</span></label>; })}</div></fieldset>;
    return <label key={field.entry_id} className="block">{label}<input className={inputClass} value={typeof value === "string" ? value : ""} maxLength={1000} type={/email/i.test(field.label) ? "email" : /contact/i.test(field.label) ? "tel" : "text"} onChange={e => change(field.entry_id, e.target.value)} />{field.help && <span className="mt-1 block text-xs text-muted-foreground">{field.help}</span>}</label>;
  }
  return <form onSubmit={pay} noValidate className="space-y-6">
    {includedWithBR && <p className="flex items-center gap-2 text-sm text-primary"><Check className="size-4" />Included with your paid BR · No event fee</p>}
    {kind === "event" ? form?.fields.map(renderField) : <>
      <fieldset><legend className="text-sm font-semibold text-accent">1. Accommodation type</legend><div className="mt-3 grid gap-3 sm:grid-cols-2">{[["BOYS", "Boys Hostel Rooms"], ["GIRLS", "Girls Lodgings"]].map(([value, label]) => <Button type="button" key={value} variant={answers["lodging"] === value ? "default" : "outline"} className="h-auto min-h-16 whitespace-normal" aria-pressed={answers["lodging"] === value} onClick={() => value && change("lodging", value)}>{answers["lodging"] === value && <Check />}{label}</Button>)}</div></fieldset>
      <fieldset><div className="flex flex-wrap items-center justify-between gap-2"><legend className="text-sm font-semibold text-accent">2. Choose stay dates</legend><Button type="button" variant="ghost" size="sm" onClick={() => change("dates", [...STAY_DATES])}>Select all 4 days</Button></div><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{STAY_DATES.map(date => { const dates = Array.isArray(answers["dates"]) ? answers["dates"] : []; const active = dates.includes(date); return <Button type="button" key={date} variant={active ? "default" : "outline"} className="h-24 flex-col gap-1" aria-pressed={active} onClick={() => change("dates", active ? dates.filter(d => d !== date) : [...dates, date])}><CalendarDays className="size-4" /><span>Day {STAY_DATES.indexOf(date) + 1}</span><span className="text-xs">{active ? "✓" : "+"} {money(config.stayFee * 100)}</span></Button>; })}</div></fieldset>
      <div><h3 className="text-sm font-semibold text-accent">3. Resident details</h3><dl className="mt-3 grid gap-4 sm:grid-cols-3">{[["Name", account.data.profile.full_name], ["College", account.data.profile.college], ["Mobile", account.data.profile.mobile]].map(([label, value]) => <div key={label} className="min-w-0"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-sm">{value}</dd></div>)}</dl></div>
      <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={answers["rules"] === "accepted"} onChange={e => change("rules", e.target.checked ? "accepted" : "")} /><span>I accept the hostel rules and will carry my original college ID or Aadhaar at check-in.</span></label>
      {!hasBR && <p role="alert" className="text-sm text-accent">An active paid Basic Registration is required before booking accommodation.</p>}
    </>}
    {kind === "event" && total !== null && total > 0 && <div><label htmlFor={`creator-code-${slug}`} className="text-sm font-semibold">Have a creator code?</label><div className="mt-2 flex gap-2"><input id={`creator-code-${slug}`} className="min-w-0 flex-1 rounded-sm border border-border bg-background/70 px-3 py-2.5 font-mono text-sm uppercase outline-hidden focus:border-primary" value={codeInput} maxLength={40} autoComplete="off" placeholder="Enter code" onChange={e => { setCodeInput(e.target.value.toUpperCase()); setApplied(null); setCodeError(null); }} /><Button type="button" variant="outline" disabled={busy || !codeInput.trim()} onClick={() => void applyCode()}>Apply</Button></div>{applied && <p role="status" className="mt-2 text-xs text-primary">{applied.code} applied · you save {money(applied.discountPaise)}</p>}{codeError && <p role="alert" className="mt-2 text-xs text-destructive">{codeError}</p>}</div>}
    <div className="border-y border-border py-5"><div className="flex items-center justify-between gap-4"><h3 className="font-display text-sm font-bold text-accent">REGISTRATION FEE</h3><p className="font-display text-2xl font-bold text-primary">{payable === null ? "—" : money(payable)}</p></div><p className="mt-2 flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" />{total === 0 ? "Free registration · No payment required" : "Pay securely with Razorpay · UPI, cards and netbanking"}</p></div>
    <Button type="submit" className="w-full" disabled={busy || Boolean(uploading) || total === null || (kind === "accommodation" && !hasBR)}>{total === 0 ? <Check /> : <CreditCard />}{busy ? "Processing…" : total === 0 ? "Register free" : `Pay ${payable === null ? "" : money(payable)} & ${kind === "event" ? "register" : "book stay"}`}</Button>
    {orderId && total !== 0 && <Button type="button" className="w-full" variant="outline" disabled={busy} onClick={() => void checkPayment(orderId)}>Check payment</Button>}
    {message && <p role="status" className="text-sm text-primary">{message}</p>}
    {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
  </form>;
}

export function EventRegistrationDialog({ title, onClose }: { title: string; onClose: () => void }) {
  const variants = formsForEvent(title, useFestivalConfig());
  const [selectedSlug, setSelectedSlug] = useState(variants[0]?.slug ?? "");
  const variant = variants.find(v => v.slug === selectedSlug);
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="max-h-[90dvh] overflow-y-auto border-primary/40 bg-background p-6 sm:max-w-2xl sm:p-8"><DialogTitle className="pr-6 font-display text-2xl font-bold">REGISTER: {title.toUpperCase()}</DialogTitle><DialogDescription className="whitespace-pre-line text-sm leading-relaxed">{variant?.form.description ?? "Registration details and fees will be announced by the event team."}</DialogDescription>{variants.length > 1 && <div className="flex flex-wrap gap-2">{variants.map(v => <Button type="button" key={v.slug} variant={v.slug === selectedSlug ? "default" : "outline"} onClick={() => setSelectedSlug(v.slug)}>{v.label}</Button>)}</div>}{variant && <RegistrationForm key={variant.slug} kind="event" slug={variant.slug} form={variant.form} />}</DialogContent></Dialog>;
}

export function AccommodationRegistration() {
  const config = useFestivalConfig();
  return <section className="mt-14 border-y border-border py-10"><p className="text-xs font-semibold tracking-widest text-accent">INSTANT ONLINE RESERVATION</p><h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">BOOK YOUR STAY ({money(config.stayFee * 100)} / DAY)</h2><p className="mt-3 mb-8 text-sm text-muted-foreground">Dates revealing soon · IGIMS Patna</p><div className="max-w-3xl"><RegistrationForm kind="accommodation" slug="campus-stay" /></div><FestivalBookingList kind="accommodation" /></section>;
}

export function FestivalBookingList({ kind }: { kind?: "event" | "accommodation" }) {
  const { user } = useAccount();
  const client = useQueryClient();
  const confirm = useServerFn(confirmFestivalPayment);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["festival-bookings", user?.id], enabled: Boolean(user), queryFn: async () => {
    if (!user) throw new Error("Sign in required");
    const { data, error } = await supabase.from("festival_bookings").select("*").eq("buyer_id", user.id).order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  } });
  async function check(id: string) {
    setBusy(id); setError(null);
    try { const result = await confirm({ data: { orderId: id } }); if (result.status === "error") throw new Error(result.error); if (result.status === "pending") setError("Payment is not confirmed yet. Please check again shortly."); await client.invalidateQueries({ queryKey: ["festival-bookings"] }); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not check payment"); }
    finally { setBusy(null); }
  }
  useEffect(() => {
    if (!query.data) return;
    const pending = query.data.filter(b => b.status === "pending" && b.razorpay_order_id);
    if (!pending.length) return;
    let active = true;
    void Promise.all(pending.map(b => confirm({ data: { orderId: b.id } }))).then(results => { if (active && results.some(r => r.status === "paid")) void client.invalidateQueries({ queryKey: ["festival-bookings"] }); }).catch(() => undefined);
    return () => { active = false; };
  }, [query.data, confirm, client]);
  if (!user) return null;
  if (query.error) return <p role="alert" className="mt-6 text-sm text-destructive">Your registrations could not load.</p>;
  const bookings = query.data?.filter(b => !kind || b.kind === kind) ?? [];
  return <div className="mt-8 space-y-4">{bookings.map(b => <article key={b.id} className="cyber-panel p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{b.item_title}</h3><p className="mt-1 text-sm text-muted-foreground">{money(b.total_paise)} · {b.kind === "event" ? "Event" : "Accommodation"}</p><p className="mt-2 break-all font-mono text-xs text-muted-foreground">Booking ID · {b.id}</p>{b.kind === "accommodation" && <p className="mt-2 text-xs text-muted-foreground">{(() => { const details = b.answers as Answers; return `${details["lodging"] === "GIRLS" ? "Girls Lodgings" : "Boys Hostel"} · ${Array.isArray(details["dates"]) ? details["dates"].join(", ") : ""}`; })()}</p>}</div><span className={`text-xs font-semibold ${b.status !== "pending" ? "text-primary" : "text-accent"}`}>{b.status === "confirmed" ? "FREE · CONFIRMED" : b.status === "paid" ? "PAID · CONFIRMED" : "PAYMENT PENDING"}</span></div>{b.status === "pending" && <Button className="mt-3" size="sm" variant="outline" disabled={busy === b.id} onClick={() => void check(b.id)}>{busy === b.id ? "Checking…" : "Check payment"}</Button>}</article>)}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}</div>;
}