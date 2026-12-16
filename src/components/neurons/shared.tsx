import { useEffect, useState } from "react";
import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import QRCode from "qrcode";
import { Brain, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/account/AccountContext";
import { claimReferral, getMyNeurons, listRewards, redeemReward } from "@/lib/neurons.functions";
import { tierProgress } from "@/lib/neurons";

export const rewardsQuery = queryOptions({ queryKey: ["neuron-rewards"], queryFn: () => listRewards() });
export const REF_KEY = "cerebrexia-referral";

export function useMyNeurons() {
  const { user } = useAccount();
  const load = useServerFn(getMyNeurons);
  return useQuery({ queryKey: ["festival-account", "neurons", user?.id], enabled: Boolean(user), queryFn: () => load() });
}

export function TierBadge({ tier, creator = false }: { tier: string; creator?: boolean }) {
  const royal = tier === "Crowned Intellect" || tier === "Creator of the Year";
  return <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-[0.18em] uppercase ${royal || creator ? "border-accent text-accent" : "border-primary text-primary"}`}><Brain aria-hidden className="size-3.5" />{tier}</span>;
}
/** The signed-in member's tier, shown beside their QR passes. */
export function MyTierBadge() {
  const neurons = useMyNeurons();
  if (!neurons.data) return null;
  return <span className="inline-flex items-center gap-3"><span className="sr-only">Your Neurons tier:</span><TierBadge tier={tierProgress(neurons.data.earned).tier.name} /></span>;
}

export function CodeQR({ value, label }: { value: string; label: string }) {
  const [png, setPng] = useState("");
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, { width: 480, margin: 3, errorCorrectionLevel: "M" }).then(url => { if (active) setPng(url); }).catch(() => undefined);
    return () => { active = false; };
  }, [value]);
  return png ? <img src={png} alt={label} className="mt-3 aspect-square w-40 max-w-full rounded-sm" /> : <p role="status" className="mt-3 text-sm text-muted-foreground">Generating QR…</p>;
}

/** Remembers a ?ref= code from a shared link and attaches it once the visitor signs in. */
export function ReferralCapture() {
  const { user } = useAccount();
  const claim = useServerFn(claimReferral);
  const client = useQueryClient();
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get("ref");
      if (code && /^[A-Za-z0-9]{4,20}$/.test(code)) window.localStorage.setItem(REF_KEY, code.toUpperCase());
    } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => {
    if (!user) return;
    let code: string | null = null;
    try { code = window.localStorage.getItem(REF_KEY); } catch { return; }
    if (!code) return;
    claim({ data: { code } }).then(() => { try { window.localStorage.removeItem(REF_KEY); } catch { /* ignore */ } void client.invalidateQueries({ queryKey: ["festival-account", "neurons"] }); }).catch(() => undefined);
  }, [user, claim, client]);
  return null;
}

export function RewardsCatalogue() {
  const { user } = useAccount();
  const rewards = useQuery(rewardsQuery);
  const neurons = useMyNeurons();
  const redeem = useServerFn(redeemReward);
  const client = useQueryClient();
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  async function spend(id: string, name: string, cost: number) {
    if (!window.confirm(`Redeem ${name} for ${cost} Neurons?`)) return;
    setBusy(id); setNotice(null);
    try {
      const result = await redeem({ data: { rewardId: id } });
      setNotice(result.ok ? { ok: true, text: `Redeemed! Your code is ${result.code}. Show its QR from your dashboard at the stall.` } : { ok: false, text: result.error ?? "Redemption failed." });
      await Promise.all([client.invalidateQueries({ queryKey: ["neuron-rewards"] }), client.invalidateQueries({ queryKey: ["festival-account", "neurons"] })]);
    } catch { setNotice({ ok: false, text: "Redemption failed. No Neurons were spent." }); }
    finally { setBusy(""); }
  }
  if (rewards.isPending) return <p role="status" className="mt-6 text-sm text-muted-foreground">Loading rewards…</p>;
  if (rewards.isError) return <div className="mt-6"><p role="alert" className="text-sm">Rewards could not load.</p><Button variant="outline" className="mt-3" onClick={() => void rewards.refetch()}>Try again</Button></div>;
  if (!rewards.data.length) return <p className="mt-6 text-sm text-muted-foreground">Rewards revealing soon.</p>;
  const balance = neurons.data?.balance ?? 0;
  return <div>
    <div aria-live="polite">{notice && <p role={notice.ok ? "status" : "alert"} className={`mt-5 text-sm ${notice.ok ? "text-primary" : "text-destructive"}`}>{notice.text}</p>}</div>
    <ul className="mt-6 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-4">{rewards.data.map(r => {
      const soldOut = r.stock <= 0; const short = balance < r.cost;
      return <li key={r.id} className="flex flex-col rounded-sm border border-border bg-card p-5">
        {r.image_url ? <img src={r.image_url} alt={r.name} loading="lazy" className="aspect-video w-full rounded-sm object-cover" /> : <div aria-hidden className="flex aspect-video w-full items-center justify-center rounded-sm bg-secondary/40"><Gift className="size-9 text-accent" /></div>}
        <p className="mt-4 text-[10px] tracking-[0.22em] text-accent uppercase">{r.category}</p>
        <h3 className="mt-1 font-semibold">{r.name}</h3>
        {r.description && <p className="mt-2 text-sm text-muted-foreground">{r.description}</p>}
        <p className="mt-3 font-display text-xl font-bold text-primary">{r.cost} <span className="text-xs font-sans font-normal text-muted-foreground">Neurons</span></p>
        <p className="mt-1 text-xs text-muted-foreground">{soldOut ? "Out of stock" : `${r.stock} left`}</p>
        <div className="mt-auto pt-4">{user
          ? <Button className="w-full" disabled={soldOut || short || Boolean(busy) || neurons.isPending} onClick={() => void spend(r.id, r.name, r.cost)}>{busy === r.id ? "Redeeming…" : soldOut ? "Out of stock" : short ? `Need ${r.cost - balance} more` : "Redeem"}</Button>
          : <Button asChild variant="outline" className="w-full"><Link to="/register">Log in to redeem</Link></Button>}</div>
      </li>;
    })}</ul>
  </div>;
}
