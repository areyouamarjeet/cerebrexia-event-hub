import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient, queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, ExternalLink, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/components/account/AccountContext";
import { getCreatorsWall, getLeaderboards, submitContent } from "@/lib/neurons.functions";
import { CONTENT_TYPES, contentLabel, contentTypeIds, CREATOR_RULES, CREATOR_TIERS, EARN_RULES, TIERS, VIEW_BRACKETS, type ContentType } from "@/lib/neurons";
import { RewardsCatalogue, TierBadge, useMyNeurons } from "./shared";

export const leaderboardQuery = queryOptions({ queryKey: ["neuron-leaderboards"], queryFn: () => getLeaderboards() });
export const wallQuery = queryOptions({ queryKey: ["neuron-creators-wall"], queryFn: () => getCreatorsWall() });
const field = "mt-2 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-primary";

function Heading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return <header><p className="text-xs font-semibold tracking-[0.3em] text-accent uppercase">{eyebrow}</p><h1 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-6xl">{title}</h1><p className="mt-5 max-w-2xl text-muted-foreground">{intro}</p></header>;
}
function Tiers() {
  return <ul className="mt-6 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-4">{TIERS.map((t, i) => <li key={t.name} className="cyber-panel p-6"><TierBadge tier={t.name} /><p className="mt-4 font-display text-2xl font-bold text-primary">{t.min.toLocaleString("en-IN")}{TIERS[i + 1] ? `–${((TIERS[i + 1]?.min ?? 0) - 1).toLocaleString("en-IN")}` : "+"}</p><p className="text-xs text-muted-foreground">Neurons earned</p><ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{t.perks.map(p => <li key={p}>{p}</li>)}</ul></li>)}</ul>;
}
const rewardFaqs = [
  { q: "What are Neurons?", a: "Neurons are Cerebrexia '27 reward points. You earn them by registering, showing up, creating and bringing friends — then spend them on rewards." },
  { q: "When do my Neurons appear?", a: "Payments and scans add Neurons automatically. Social posts and creator content are added after an organiser approves them." },
  { q: "Does spending Neurons lower my tier?", a: "No. Your tier is based on the Neurons you have earned in total. Spending only lowers the balance you can redeem." },
  { q: "What happens if my payment is refunded?", a: "The Neurons from that payment are removed automatically, including any referral bonus it created." },
  { q: "How do I collect a reward?", a: "Redeem it from your dashboard to get a unique code and QR. Show it at the stall; a volunteer scans it and marks it used. Each code works once." },
];
export function RewardsPage() {
  const { user } = useAccount();
  return <section className="mx-auto max-w-6xl px-5 py-24">
    <Heading eyebrow="Neurons · Rewards" title="EVERY SIGNAL COUNTS" intro="Register, show up, create and bring your friends. Every action fires Neurons — climb the tiers and trade them for rewards at Cerebrexia '27." />
    <div className="mt-8 flex flex-wrap gap-3"><Button asChild className="glow"><Link to={user ? "/dashboard" : "/register"}>{user ? "My Neurons" : "Log in to start earning"}<ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/leaderboard">Leaderboard</Link></Button><Button asChild variant="outline"><Link to="/creators">Creator Program</Link></Button></div>

    <h2 className="mt-16 font-display text-2xl font-bold">How to earn</h2>
    <ul className="mt-6 grid list-none gap-3 md:grid-cols-2">{EARN_RULES.map(r => <li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-sm border border-border bg-card p-4"><div className="min-w-0"><p className="font-semibold">{r.label}</p><p className="mt-1 text-sm text-muted-foreground">{r.note}</p></div><p className="font-mono font-bold text-primary">{r.points}</p></li>)}</ul>

    <h2 className="mt-16 font-display text-2xl font-bold">Tiers</h2>
    <Tiers />

    <h2 className="mt-16 font-display text-2xl font-bold">Rewards catalogue</h2>
    <p className="mt-2 text-sm text-muted-foreground">Redeem from your dashboard, then show your code at the stall.</p>
    <RewardsCatalogue />

    <h2 className="mt-16 font-display text-2xl font-bold">Rules</h2>
    <ul className="mt-5 list-disc space-y-2 pl-5 text-muted-foreground">
      <li>Each action earns Neurons once — one attendance scan per event, one visit per sponsor stall, one feedback per event.</li>
      <li>Referral Neurons are added only when your friend's Basic Registration payment is confirmed.</li>
      <li>Social posts must use #Cerebrexia27 and tag @igimsfest; one approved post per day.</li>
      <li>Refunded or cancelled payments remove the Neurons they earned.</li>
      <li>Rewards are subject to stock. Organisers may adjust or remove Neurons gained unfairly.</li>
    </ul>

    <h2 className="mt-16 font-display text-2xl font-bold">Questions</h2>
    <dl className="mt-5 divide-y divide-border border-y border-border">{rewardFaqs.map(f => <div key={f.q} className="py-5"><dt className="font-semibold">{f.q}</dt><dd className="mt-2 text-muted-foreground">{f.a}</dd></div>)}</dl>
  </section>;
}

const tabs = [{ id: "overall", label: "Overall" }, { id: "creators", label: "Creators" }, { id: "colleges", label: "Colleges" }] as const;
export type LeaderboardTab = (typeof tabs)[number]["id"];
export function LeaderboardPage({ tab, onTab }: { tab: LeaderboardTab; onTab: (tab: LeaderboardTab) => void }) {
  const { data } = useSuspenseQuery(leaderboardQuery);
  const people = tab === "creators" ? data.creators : data.overall;
  const top = data.colleges[0];
  return <section className="mx-auto max-w-5xl px-5 py-24">
    <Heading eyebrow="Neurons · Leaderboard" title="THE BRIGHTEST SIGNALS" intro="Top members and colleges by Neurons earned. The college with the most Neurons wins Most Spirited College." />
    <div role="tablist" aria-label="Leaderboard" className="mt-10 flex flex-wrap gap-2 border-b border-border pb-4">{tabs.map(t => <Button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls="leaderboard-panel" variant={tab === t.id ? "default" : "ghost"} onClick={() => onTab(t.id)}>{t.label}</Button>)}</div>
    <div role="tabpanel" id="leaderboard-panel" aria-labelledby={`tab-${tab}`} className="mt-6">
      {tab === "colleges" ? <>
        {top && <div className="cyber-panel glow mb-6 p-6"><p className="text-[10px] tracking-[0.28em] text-accent uppercase">Most Spirited College · currently leading</p><p className="mt-2 font-display text-2xl font-bold">{top.college}</p><p className="mt-1 text-sm text-muted-foreground">{top.points.toLocaleString("en-IN")} Neurons · {top.members} {top.members === 1 ? "member" : "members"}</p></div>}
        {data.colleges.length ? <ol className="list-none divide-y divide-border">{data.colleges.map(c => <li key={c.place} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-4"><span className="font-display text-lg font-bold text-accent">{c.place}</span><div className="min-w-0"><p className="truncate font-semibold">{c.college}</p><p className="text-xs text-muted-foreground">{c.members} {c.members === 1 ? "member" : "members"}</p></div><p className="font-mono font-bold text-primary">{c.points.toLocaleString("en-IN")}</p></li>)}</ol> : <Empty />}
      </> : people.length ? <ol className="list-none divide-y divide-border">{people.map(p => <li key={p.place} className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 py-4"><span className="font-display text-lg font-bold text-accent">{p.place}</span><div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="truncate text-xs text-muted-foreground">{p.college} · {p.tier}</p></div><p className="font-mono font-bold text-primary">{p.points.toLocaleString("en-IN")}</p></li>)}</ol> : <Empty />}
    </div>
  </section>;
}
function Empty() { return <p className="cyber-panel p-8 text-center text-muted-foreground">No Neurons on the board yet. <Link to="/rewards" className="font-semibold text-primary">See how to earn</Link></p>; }

export function CreatorsPage() {
  const { user, ready } = useAccount();
  const { data: wall } = useSuspenseQuery(wallQuery);
  const mine = useMyNeurons();
  const submit = useServerFn(submitContent);
  const client = useQueryClient();
  const [contentType, setContentType] = useState<ContentType>("reel");
  const [url, setUrl] = useState(""); const [referralLink, setReferralLink] = useState("");
  const [busy, setBusy] = useState(false); const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  async function send() {
    setBusy(true); setNote(null);
    try {
      const result = await submit({ data: { contentType, url, ...(referralLink.trim() ? { referralLink: referralLink.trim() } : {}) } });
      setNote(result.ok ? { ok: true, text: "Submitted! Neurons are added once an organiser approves it." } : { ok: false, text: result.error });
      if (result.ok) { setUrl(""); setReferralLink(""); await client.invalidateQueries({ queryKey: ["festival-account", "neurons"] }); }
    } catch { setNote({ ok: false, text: "Submission could not be saved. Check the link and try again." }); }
    finally { setBusy(false); }
  }
  return <section className="mx-auto max-w-6xl px-5 py-24">
    <Heading eyebrow="Neurons · Creator Program" title="CREATE THE MEMORY" intro="Make reels, vlogs, memes and recaps for Cerebrexia '27. Approved content earns Neurons on the same balance as everything else — plus creator badges." />
    <div className="mt-12 grid gap-8 lg:grid-cols-2">
      <div>
        <h2 className="font-display text-2xl font-bold">What you earn</h2>
        <ul className="mt-5 list-none divide-y divide-border border-y border-border">{CONTENT_TYPES.map(c => <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-sm"><span>{c.label}</span><span className="text-right font-mono text-primary">{c.points}</span></li>)}</ul>
        <h3 className="mt-8 font-semibold">View bonus · checked 7 days after posting</h3>
        <ul className="mt-3 list-none divide-y divide-border border-y border-border">{VIEW_BRACKETS.map(v => <li key={v.views} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 py-3 text-sm"><span>{v.label}</span><span className="font-mono text-primary">+{v.bonus}</span></li>)}</ul>
        <p className="mt-2 text-xs text-muted-foreground">Only the highest bracket counts.</p>
        <h3 className="mt-8 font-semibold">Creator badges</h3>
        <ul className="mt-3 list-none space-y-3">{CREATOR_TIERS.map(t => <li key={t.name} className="flex flex-wrap items-center gap-3"><TierBadge tier={t.name} creator /><span className="text-sm text-muted-foreground">{t.rule}</span></li>)}</ul>
      </div>
      <div>
        <div className="cyber-panel p-6">
          <h2 className="font-display text-2xl font-bold">Rules</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{CREATOR_RULES.map(r => <li key={r}>{r}</li>)}</ul>
        </div>
        <div className="cyber-panel mt-6 p-6">
          <h2 className="font-display text-2xl font-bold">Submit content</h2>
          {!ready ? <p role="status" className="mt-4 text-sm text-muted-foreground">Checking your account…</p> : !user ? <><p className="mt-3 text-sm text-muted-foreground">Log in to submit your post for approval.</p><Button asChild className="mt-4"><Link to="/register">Log in to submit</Link></Button></> :
          <form className="mt-4" onSubmit={e => { e.preventDefault(); void send(); }}>
            <label htmlFor="content-type" className="text-sm text-muted-foreground">Type</label>
            <select id="content-type" className={field} value={contentType} onChange={e => { const v = contentTypeIds.find(id => id === e.target.value); if (v) setContentType(v); }}>{CONTENT_TYPES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
            <label htmlFor="content-url" className="mt-4 block text-sm text-muted-foreground">{contentType === "social_post" ? "Link to your public post" : "Instagram or YouTube link"}</label>
            <input id="content-url" type="url" required maxLength={500} inputMode="url" placeholder="https://" className={field} value={url} onChange={e => setUrl(e.target.value)} />
            <label htmlFor="content-referral" className="mt-4 block text-sm text-muted-foreground">Referral link used in the post (optional)</label>
            <input id="content-referral" type="url" maxLength={500} inputMode="url" placeholder="https://" className={field} value={referralLink} onChange={e => setReferralLink(e.target.value)} />
            <Button type="submit" className="mt-5 w-full" disabled={busy}><Send />{busy ? "Submitting…" : "Submit for approval"}</Button>
            <div aria-live="polite">{note && <p role={note.ok ? "status" : "alert"} className={`mt-3 text-sm ${note.ok ? "text-primary" : "text-destructive"}`}>{note.text}</p>}</div>
          </form>}
        </div>
        {user && mine.data && mine.data.submissions.length > 0 && <div className="mt-6">
          <h3 className="font-semibold">My submissions</h3>
          <ul className="mt-3 list-none divide-y divide-border">{mine.data.submissions.map(s => <li key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><div className="min-w-0"><p>{contentLabel(s.content_type)}</p><a href={s.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary">{s.url}</a></div><span className={s.status === "approved" ? "text-primary" : s.status === "rejected" ? "text-destructive" : "text-accent"}>{s.status === "pending" ? "In review" : s.status === "approved" ? "Approved" : "Not approved"}</span></li>)}</ul>
        </div>}
      </div>
    </div>

    <h2 className="mt-20 font-display text-2xl font-bold">Creators Wall</h2>
    {wall.length ? <ul className="mt-6 grid list-none gap-4 sm:grid-cols-2 lg:grid-cols-3">{wall.map(w => <li key={w.id} className="cyber-panel flex flex-col p-6">
      <div className="flex flex-wrap items-center gap-2"><span className="text-[10px] tracking-[0.22em] text-accent uppercase">{contentLabel(w.content_type)}</span>{w.featured && <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.18em] text-primary uppercase"><Sparkles aria-hidden className="size-3" />Featured</span>}</div>
      <p className="mt-3 font-display text-lg font-bold">{w.name}</p><p className="text-sm text-muted-foreground">{w.college}</p>
      {w.creator_tier && <div className="mt-3"><TierBadge tier={w.creator_tier} creator /></div>}
      <a href={w.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary">View post<span className="sr-only"> by {w.name}</span><ExternalLink aria-hidden className="size-4" /></a>
    </li>)}</ul> : <p className="cyber-panel mt-6 p-8 text-center text-muted-foreground">The wall is waiting for its first creator. Submit your content above.</p>}
  </section>;
}

export function NeuronsTeaser() {
  return <section aria-labelledby="neurons-teaser" className="relative px-5 py-24">
    <div className="cyber-panel mx-auto grid max-w-5xl gap-8 p-8 sm:p-12 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-center">
      <div>
        <p className="text-[10px] font-semibold tracking-[0.32em] text-accent uppercase">New · Neurons rewards</p>
        <h2 id="neurons-teaser" className="text-cyber mt-4 font-display text-3xl font-bold sm:text-4xl">Every signal earns Neurons</h2>
        <p className="mt-4 text-muted-foreground">Register, show up, create and bring your friends. Climb from Intern to Crowned Intellect and trade Neurons for food coupons, merch and lucky draw entries.</p>
        <div className="mt-7 flex flex-wrap gap-3"><Button asChild className="glow"><Link to="/rewards">See rewards<ArrowRight /></Link></Button><Button asChild variant="outline"><Link to="/leaderboard">Leaderboard</Link></Button></div>
      </div>
      <ul className="list-none space-y-3">{TIERS.map(t => <li key={t.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-3"><TierBadge tier={t.name} /><span className="font-mono text-sm text-muted-foreground">{t.min.toLocaleString("en-IN")}+</span></li>)}</ul>
    </div>
  </section>;
}
