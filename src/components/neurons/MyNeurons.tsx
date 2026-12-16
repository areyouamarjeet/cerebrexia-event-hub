import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Brain, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { creatorTier, REASON_LABELS, tierProgress } from "@/lib/neurons";
import { CodeQR, RewardsCatalogue, TierBadge, useMyNeurons } from "./shared";

export function MyNeurons() {
  const neurons = useMyNeurons();
  const [copied, setCopied] = useState(false);
  const [openQr, setOpenQr] = useState("");
  if (neurons.isPending) return <section className="cyber-panel mt-8 p-6"><p role="status" className="text-sm text-muted-foreground">Loading your Neurons…</p></section>;
  if (neurons.isError) return <section className="cyber-panel mt-8 p-6"><p role="alert">Your Neurons could not load.</p><Button variant="outline" className="mt-3" onClick={() => void neurons.refetch()}>Try again</Button></section>;
  const d = neurons.data;
  const progress = tierProgress(d.earned);
  const approvedCreator = d.submissions.filter(s => s.kind === "creator" && s.status === "approved").length;
  const creator = creatorTier(d.creatorPoints, approvedCreator, d.creatorOfYear);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/register?ref=${d.referralCode}`;
  const shareText = `Join me at Cerebrexia '27, IGIMS Patna! Register with my link: ${link}`;
  return <section aria-labelledby="my-neurons" className="cyber-panel mt-8 p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="my-neurons" className="flex items-center gap-3 font-display text-xl font-bold"><Brain aria-hidden className="text-primary" />MY NEURONS</h2>
      <div className="flex flex-wrap gap-2"><TierBadge tier={progress.tier.name} />{creator && <TierBadge tier={creator} creator />}</div>
    </div>
    <div className="mt-6 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
      <div><p className="text-cyber font-display text-5xl font-black">{d.balance}</p><p className="mt-1 text-xs tracking-widest text-muted-foreground uppercase">Neurons to spend</p></div>
      <div>
        <p className="text-sm">{progress.next ? <>{progress.toNext} Neurons to <span className="font-semibold text-accent">{progress.next.name}</span></> : "You've reached the highest tier."}</p>
        <div role="progressbar" aria-label={progress.next ? `Progress to ${progress.next.name}` : "Tier progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-700" style={{ width: `${progress.percent}%` }} /></div>
        <p className="mt-3 text-xs text-muted-foreground">{d.earned} earned in total · {progress.tier.name} perks: {progress.tier.perks.join(", ")}</p>
      </div>
    </div>
    <div className="mt-6 flex flex-wrap gap-3">
      <Button asChild><Link to="/creators">Submit content<ArrowRight /></Link></Button>
      <Button asChild variant="outline"><Link to="/rewards">How to earn</Link></Button>
      <Button asChild variant="outline"><Link to="/leaderboard">Leaderboard</Link></Button>
    </div>

    <div className="mt-8 border-t border-border pt-6">
      <h3 className="font-semibold">Refer a friend · +50 Neurons</h3>
      <p className="mt-1 text-sm text-muted-foreground">You earn when a friend signs up with your link and their Basic Registration payment is confirmed.</p>
      <label htmlFor="referral-link" className="mt-4 block text-sm text-muted-foreground">Your referral link</label>
      <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input id="referral-link" readOnly value={link} onFocus={e => e.currentTarget.select()} className="w-full min-w-0 rounded-sm border border-border bg-background px-3 py-2 font-mono text-sm" />
        <Button variant="outline" onClick={() => { void navigator.clipboard?.writeText(link).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 2500); }).catch(() => undefined); }}><Copy />{copied ? "Copied" : "Copy"}</Button>
        <Button asChild variant="outline"><a href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noreferrer"><Share2 />WhatsApp</a></Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Referral code · <span className="font-mono">{d.referralCode}</span></p>
    </div>

    <div className="mt-8 border-t border-border pt-6">
      <h3 className="font-semibold">Redeem Neurons</h3>
      <RewardsCatalogue />
    </div>

    {d.redemptions.length > 0 && <div className="mt-8 border-t border-border pt-6">
      <h3 className="font-semibold">My redemptions</h3>
      <ul className="mt-3 list-none divide-y divide-border">{d.redemptions.map(r => <li key={r.id} className="py-4">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0"><p className="font-semibold">{r.reward_name}</p><p className="mt-1 break-all font-mono text-sm text-primary">{r.code}</p><p className="mt-1 text-xs text-muted-foreground">{r.status === "used" ? `Used ${r.used_at ? new Date(r.used_at).toLocaleString() : ""}` : "Not used yet · show this at the stall"}</p></div>
          {r.status === "issued" && <Button variant="outline" size="sm" aria-expanded={openQr === r.id} onClick={() => setOpenQr(openQr === r.id ? "" : r.id)}>{openQr === r.id ? "Hide QR" : "Show QR"}</Button>}
        </div>
        {openQr === r.id && <CodeQR value={r.code} label={`Redemption QR for ${r.reward_name}`} />}
      </li>)}</ul>
    </div>}

    <div className="mt-8 border-t border-border pt-6">
      <h3 className="font-semibold">Recent history</h3>
      {d.history.length ? <ul className="mt-3 list-none divide-y divide-border">{d.history.map(h => <li key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-sm"><div className="min-w-0"><p>{REASON_LABELS[h.reason] ?? h.reason}</p><p className="mt-0.5 text-xs text-muted-foreground">{new Date(h.created_at).toLocaleDateString()}{h.reason === "admin_adjustment" && h.note ? ` · ${h.note}` : ""}</p></div><p className={`font-mono font-semibold ${h.points > 0 ? "text-primary" : "text-destructive"}`}>{h.points > 0 ? "+" : ""}{h.points}</p></li>)}</ul>
        : <p className="mt-3 text-sm text-muted-foreground">No Neurons yet. Complete your Basic Registration or register for an event to fire your first signal.</p>}
    </div>
  </section>;
}
