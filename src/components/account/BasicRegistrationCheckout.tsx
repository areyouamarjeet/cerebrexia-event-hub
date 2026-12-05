import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, BadgePercent, Check, Minus, Plus, ShieldCheck, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccountDetails } from "./AccountContext";
import { MAX_GROUP_PAID_QUANTITY, quoteRegistration, registrationStatus } from "./registration";
import { discountRupees, type ManagedPromo } from "@/lib/festival-config";
import { previewBRQuote } from "@/lib/festival-config.functions";
import { useFestivalConfig } from "@/components/site/FestivalConfigContext";
import { detailsSchema } from "@/components/site/RegisterPanel";
import { startRazorpayCheckout, confirmRazorpayOrder } from "@/lib/razorpay.functions";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import { syncRegistrationToFirebase } from "@/lib/firebase-sync.functions";

const formatFee = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);

export function BasicRegistrationCheckout() {
  const config = useFestivalConfig();
  const fee = formatFee(config.brFee);
  const previewPromo = useServerFn(previewBRQuote);
  const account = useAccountDetails();
  const client = useQueryClient();
  const startCheckout = useServerFn(startRazorpayCheckout);
  const confirmOrder = useServerFn(confirmRazorpayOrder);
  const syncToFirebase = useServerFn(syncRegistrationToFirebase);
  const [quantity, setQuantity] = useState(1);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<ManagedPromo | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const quote = quoteRegistration(quantity, config.brFee);
  const promoDiscount = discountRupees(quote.subtotal - quote.groupDiscount, appliedPromo);
  const pricing = { promoDiscount, total: quote.subtotal - quote.groupDiscount - promoDiscount };
  const complete = account.data && detailsSchema.safeParse(account.data.profile).success;
  const credentials = account.data?.credentials;

  useEffect(() => {
    setOrderId(null);
    setNotice(null);
  }, [quantity, appliedPromo, config.brFee]);

  async function applyPromo(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await previewPromo({ data: { quantity, code: promoInput } });
      if (!result.valid) throw new Error("That promo code is invalid or inactive.");
      setAppliedPromo(result.promo);
      setPromoError(null);
    } catch (caught) {
      setAppliedPromo(null);
      setPromoError(caught instanceof Error ? caught.message : "Promo code could not be checked.");
    } finally {
      setBusy(false);
    }
  }

  const confirm = useCallback(async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      const result = await confirmOrder({ data: { orderId: id } });
      if (result.status === "error") throw new Error(result.error);
      if (result.status === "paid") {
        setNotice("Payment verified. Your BR passes are now active.");
        await client.invalidateQueries({ queryKey: ["festival-account"] });
        void syncToFirebase().catch(() => undefined);
      } else {
        setError("Payment is not confirmed yet. If you paid, wait a moment and use Check payment.");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Payment confirmation failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }, [client, confirmOrder, syncToFirebase]);

  useEffect(() => {
    const pendingOrder = account.data?.orders.find((order) => order.status === "pending" && order.razorpay_order_id);
    if (pendingOrder) void confirm(pendingOrder.id);
  }, [account.data?.orders, confirm]);

  async function pay() {
    setBusy(true);
    setError(null);
    setNotice(null);
    const id = orderId ?? crypto.randomUUID();
    setOrderId(id);
    try {
      const result = await startCheckout({
        data: { orderId: id, paidQuantity: quantity, ...(appliedPromo ? { promoCode: appliedPromo.code } : {}) },
      });
      if (result.status === "error") throw new Error(result.error);
      if (result.status === "paid") {
        setNotice("This order is already paid and your BR passes are active.");
        await client.invalidateQueries({ queryKey: ["festival-account"] });
        return;
      }
      await openRazorpayCheckout({
        key: result.keyId,
        order_id: result.rzpOrderId,
        amount: result.amount,
        currency: result.currency,
        name: "Cerebrexia '27",
        description: `${quote.totalQuantity} Basic Registration passes`,
        prefill: {
          name: account.data?.profile.full_name ?? "",
          email: account.user?.email ?? "",
          contact: account.data?.profile.mobile ?? "",
        },
        handler: () => { void confirm(id); },
        modal: { ondismiss: () => { void confirm(id); } },
      }, setError);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Razorpay checkout could not be opened");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <article className="cyber-panel glow self-start p-6 sm:p-8">
      <Ticket className="size-8 text-primary" />
      <h2 className="mt-5 font-display text-2xl font-bold">CHOOSE YOUR BR QUANTITY</h2>
      <p className="mt-4 text-4xl font-bold text-primary">{fee}<span className="ml-2 text-sm font-normal text-muted-foreground">per paid BR</span></p>
      <p className="mt-5 flex items-center gap-2 text-sm"><Check className="size-4 text-primary" />Opening Night, Star Night &amp; Pro Night</p>
      <div className="mt-7 rounded-sm border border-accent/40 bg-accent/5 p-4">
        <p className="font-display text-sm font-bold text-accent">9 PAID BR = 1 EXTRA BR FREE</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">The offer repeats automatically: 18 paid BR = 2 free, 27 paid BR = 3 free.</p>
        <div className="mt-4 flex items-center gap-3">
          <Button type="button" variant="outline" size="icon" aria-label="Remove one paid BR" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Minus /></Button>
          <label className="flex-1 text-center"><span className="sr-only">Number of paid Basic Registrations</span><input aria-label="Number of paid Basic Registrations" type="number" min={1} max={MAX_GROUP_PAID_QUANTITY} value={quantity} onChange={(event) => { const value = event.target.valueAsNumber; if (Number.isInteger(value) && value >= 1 && value <= MAX_GROUP_PAID_QUANTITY) setQuantity(value); }} className="w-full rounded-sm border border-border bg-background/70 px-3 py-2 text-center font-mono text-lg outline-hidden focus:border-primary" /></label>
          <Button type="button" variant="outline" size="icon" aria-label="Add one paid BR" disabled={quantity >= MAX_GROUP_PAID_QUANTITY} onClick={() => setQuantity((current) => Math.min(MAX_GROUP_PAID_QUANTITY, current + 1))}><Plus /></Button>
        </div>
        <p className="mt-3 text-center text-sm text-primary">{quote.totalQuantity} BR total · {quote.paidQuantity} paid + {quote.freeQuantity} free</p>
      </div>
      <form onSubmit={applyPromo} className="mt-6">
        <label htmlFor="br-promo" className="flex items-center gap-2 text-sm font-semibold"><BadgePercent className="size-4 text-accent" />Have a promo code?</label>
        <div className="mt-2 flex gap-2"><input id="br-promo" value={promoInput} onChange={(event) => setPromoInput(event.target.value)} placeholder="Enter code" autoComplete="off" className="min-w-0 flex-1 rounded-sm border border-border bg-background/70 px-4 py-2.5 font-mono text-sm uppercase outline-hidden focus:border-primary" /><Button type="submit" variant="outline" disabled={busy}>Apply</Button></div>
        {promoError && <p role="alert" className="mt-2 text-xs text-destructive">{promoError}</p>}
        {appliedPromo && <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-primary"><span>{appliedPromo.code} applied · {appliedPromo.discount_type === "amount" ? formatFee(appliedPromo.amount_off) : `${appliedPromo.percent_off}%`} off</span><Button type="button" variant="link" size="sm" onClick={() => { setAppliedPromo(null); setPromoInput(""); }}>Remove</Button></p>}
      </form>
      <dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{quote.totalQuantity} BR at {fee}</dt><dd>{formatFee(quote.subtotal)}</dd></div>
        {quote.groupDiscount > 0 && <div className="flex justify-between gap-4 text-primary"><dt>9+1 group saving</dt><dd>-{formatFee(quote.groupDiscount)}</dd></div>}
        {pricing.promoDiscount > 0 && <div className="flex justify-between gap-4 text-primary"><dt>Promo saving</dt><dd>-{formatFee(pricing.promoDiscount)}</dd></div>}
        <div className="flex items-end justify-between gap-4 border-t border-border pt-4"><dt className="font-semibold">Total payable</dt><dd className="font-display text-2xl font-bold text-primary">{formatFee(pricing.total)}</dd></div>
      </dl>
      <div className="mt-6 flex gap-3 rounded-sm border border-border bg-background/40 p-4"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="text-sm font-semibold">Secure payment by Razorpay</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Cards, UPI and other methods offered by your Razorpay account are shown at checkout.</p></div></div>
      {credentials?.br_code && <div className="mt-5 text-sm"><p className="text-primary">{registrationStatus(credentials.br_code, credentials.payment_status)}</p><p className="mt-1 break-all font-mono text-xs">Your BR ID: {credentials.br_code}</p></div>}
      {!account.ready || (account.user && account.isPending) ? <p className="mt-6 text-sm">Loading your details…</p> : !account.user ? <Button asChild className="mt-6 w-full"><Link to="/register">Sign in to pay<ArrowRight /></Link></Button> : account.error ? <div className="mt-6"><Button variant="outline" onClick={() => void account.refetch()}>Try loading your account again</Button></div> : !complete ? <><p className="mt-6 text-sm text-muted-foreground">Complete your name, college, location and mobile number first.</p><Button asChild className="mt-5 w-full"><Link to="/register">Complete profile<ArrowRight /></Link></Button></> : <Button onClick={pay} disabled={busy} className="mt-6 w-full">{busy ? "Contacting Razorpay…" : `Pay ${formatFee(pricing.total)} & get ${quote.totalQuantity} BR`}<ArrowRight /></Button>}
      {orderId && <Button onClick={() => void confirm(orderId)} disabled={busy} variant="outline" className="mt-3 w-full">Check payment</Button>}
      {notice && <p role="status" className="mt-4 text-sm text-primary">{notice}</p>}
      {error && <p role="alert" className="mt-4 break-words text-sm text-destructive">{error}</p>}
      <p className="mt-5 text-xs leading-relaxed text-muted-foreground">Test mode is connected. No pass becomes active until Razorpay confirms payment.</p>
    </article>
    {(account.data?.orders.length ?? 0) > 0 && <section className="mt-8 md:col-span-2"><h2 className="font-display text-xl font-bold">YOUR BR ORDERS</h2><div className="mt-4 grid gap-4">{account.data?.orders.map((order) => <article key={order.id} className="cyber-panel p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-semibold">{order.paid_quantity} paid + {order.free_quantity} free BR</p><p className="mt-1 text-sm text-muted-foreground">{formatFee(order.total_paise / 100)} · {order.promo_code ?? "No promo code"}</p></div><div className="flex flex-wrap items-center gap-3"><span className={order.status === "paid" ? "text-primary" : "text-accent"}>{order.status === "paid" ? "PAID & ACTIVE" : "PAYMENT PENDING"}</span>{order.status === "pending" && <Button size="sm" variant="outline" disabled={busy} onClick={() => void confirm(order.id)}>Check order payment</Button>}</div></div><div className="mt-4 flex flex-wrap gap-2">{account.data?.passes.filter((pass) => pass.order_id === order.id).sort((a, b) => a.position - b.position).map((pass) => <span key={pass.id} className="rounded-sm border border-border px-2.5 py-1 font-mono text-xs">{pass.br_code} · {pass.status}</span>)}</div></article>)}</div></section>}
  </>;
}
