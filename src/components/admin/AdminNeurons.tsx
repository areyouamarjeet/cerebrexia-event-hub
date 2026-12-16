import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminAwardNeurons, getNeuronsAdmin, markEventWinner, reviewSubmission, saveReward, setCreatorOfYear, setViewBonus } from "@/lib/neurons-admin.functions";
import { contentLabel, rewardSchema, VIEW_BRACKETS, type RewardInput } from "@/lib/neurons";

const input = "mt-2 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-2 text-sm focus:border-primary outline-hidden";
const emptyReward: RewardInput = { name: "", description: "", category: "Goodies", image_url: "", cost: 100, stock: 0, active: true, sort_order: 0 };
const who = "User ID (CRX-…), BR code or email";
export function AdminNeurons() {
  const load = useServerFn(getNeuronsAdmin);
  const award = useServerFn(adminAwardNeurons); const winner = useServerFn(markEventWinner); const review = useServerFn(reviewSubmission);
  const bonus = useServerFn(setViewBonus); const reward = useServerFn(saveReward); const ofYear = useServerFn(setCreatorOfYear);
  const admin = useQuery({ queryKey: ["admin-neurons"], queryFn: () => load() });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [adjust, setAdjust] = useState({ identifier: "", kind: "adjustment" as "adjustment" | "volunteer", points: 50, reason: "" });
  const [win, setWin] = useState({ identifier: "", slug: "", place: 1 as 1 | 2 | 3 });
  const [featured, setFeatured] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState<RewardInput>(emptyReward);
  const [coy, setCoy] = useState("");
  async function run(action: () => Promise<{ ok: boolean; message?: string }>, done?: () => void) {
    setBusy(true); setNote(null);
    try { const result = await action(); setNote({ ok: result.ok, text: result.message ?? "Saved." }); if (result.ok) done?.(); await admin.refetch(); }
    catch (e) { setNote({ ok: false, text: e instanceof Error ? e.message : "Action failed. Nothing was changed." }); }
    finally { setBusy(false); }
  }
  const submit = (fn: () => void) => (e: FormEvent) => { e.preventDefault(); fn(); };
  if (admin.isPending) return <p role="status" className="py-8 text-muted-foreground">Loading Neurons…</p>;
  if (admin.isError) return <div className="py-8"><p role="alert">Neurons data could not load.</p><Button variant="outline" className="mt-3" onClick={() => void admin.refetch()}>Try again</Button></div>;
  const d = admin.data;
  const eventTitle = (ref: string) => { const [slug, place] = ref.split(":"); return `${d.events.find(e => e.slug === slug)?.title ?? slug} · ${place === "1" ? "1st" : place === "2" ? "2nd" : "3rd"}`; };
  return <section className="space-y-12 py-8">
    <div aria-live="polite" className="sticky top-2 z-10">{note && <p role={note.ok ? "status" : "alert"} className={`rounded-sm border bg-background px-4 py-3 text-sm ${note.ok ? "border-primary text-primary" : "border-destructive text-destructive"}`}>{note.text}</p>}</div>

    <div><h2 className="font-display text-xl font-bold">AWARD OR DEDUCT NEURONS</h2>
      <form className="mt-5 grid items-end gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-5" onSubmit={submit(() => void run(() => award({ data: adjust }), () => setAdjust(a => ({ ...a, identifier: "", reason: "" }))))}>
        <div className="text-sm text-muted-foreground"><label htmlFor="adj-who">{who}</label><input id="adj-who" required className={input} value={adjust.identifier} onChange={e => setAdjust(a => ({ ...a, identifier: e.target.value }))} /></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="adj-kind">Type</label><select id="adj-kind" className={input} value={adjust.kind} onChange={e => setAdjust(a => ({ ...a, kind: e.target.value === "volunteer" ? "volunteer" : "adjustment" }))}><option value="adjustment">Manual award / deduction</option><option value="volunteer">Volunteer shift completed (+100)</option></select></div>
        {adjust.kind === "adjustment" && <div className="text-sm text-muted-foreground"><label htmlFor="adj-points">Neurons (negative to deduct)</label><input id="adj-points" type="number" step="1" min="-5000" max="5000" required className={input} value={adjust.points} onChange={e => setAdjust(a => ({ ...a, points: Math.trunc(e.target.valueAsNumber || 0) }))} /></div>}
        <div className="text-sm text-muted-foreground"><label htmlFor="adj-reason">{adjust.kind === "volunteer" ? "Shift (e.g. Gate · Pronite 1)" : "Reason (required)"}</label><input id="adj-reason" required minLength={3} maxLength={200} className={input} value={adjust.reason} onChange={e => setAdjust(a => ({ ...a, reason: e.target.value }))} /></div>
        <Button type="submit" disabled={busy}><Save />Record</Button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">Every entry is logged as recorded by admin, with your reason. A volunteer shift is credited once per member per shift name.</p></div>

    <div><h2 className="font-display text-xl font-bold">EVENT WINNERS</h2>
      <form className="mt-5 grid items-end gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit(() => void run(() => winner({ data: { ...win, slug: win.slug || d.events[0]?.slug || "" } }), () => setWin(w => ({ ...w, identifier: "" }))))}>
        <div className="text-sm text-muted-foreground"><label htmlFor="win-event">Event</label><select id="win-event" className={input} value={win.slug || d.events[0]?.slug || ""} onChange={e => setWin(w => ({ ...w, slug: e.target.value }))}>{d.events.map(e => <option key={e.slug} value={e.slug}>{e.title}</option>)}</select></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="win-place">Place</label><select id="win-place" className={input} value={win.place} onChange={e => setWin(w => ({ ...w, place: e.target.value === "3" ? 3 : e.target.value === "2" ? 2 : 1 }))}><option value="1">1st · +200</option><option value="2">2nd · +150</option><option value="3">3rd · +100</option></select></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="win-who">{who}</label><input id="win-who" required className={input} value={win.identifier} onChange={e => setWin(w => ({ ...w, identifier: e.target.value }))} /></div>
        <Button type="submit" disabled={busy}><Save />Mark winner</Button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">For team events, mark each team member separately.</p>
      {d.winners.length > 0 && <ul className="mt-4 list-none divide-y divide-border">{d.winners.map(w => <li key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><span className="min-w-0 truncate">{w.name} · {eventTitle(w.source_ref)}</span><span className="font-mono text-primary">+{w.points}</span></li>)}</ul>}</div>

    <div><h2 className="font-display text-xl font-bold">APPROVAL QUEUE · {d.pending.length} waiting</h2>
      {d.pending.length ? <ul className="mt-5 list-none divide-y divide-border border-y border-border">{d.pending.map(s => {
        const flag = s.content_type === "meme" ? "Featured (100 instead of 30)" : s.content_type === "photo" ? "Picked for gallery (50)" : null;
        return <li key={s.id} className="py-5">
          <p className="text-sm font-semibold">{s.name} · {contentLabel(s.content_type)}</p>
          <a href={s.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm text-primary">{s.url}</a>
          {s.referral_link && <p className="mt-1 break-all text-xs text-muted-foreground">Referral link: {s.referral_link}</p>}
          <p className="mt-1 text-xs text-muted-foreground">Submitted {new Date(s.created_at).toLocaleString()}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {flag && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={featured[s.id] ?? false} onChange={e => setFeatured(f => ({ ...f, [s.id]: e.target.checked }))} />{flag}</label>}
            <Button size="sm" disabled={busy} onClick={() => void run(() => review({ data: { id: s.id, approve: true, featured: featured[s.id] ?? false } }))}><Check />Approve</Button>
            <Button size="sm" variant="outline" disabled={busy} onClick={() => void run(() => review({ data: { id: s.id, approve: false, featured: false } }))}><X />Reject</Button>
          </div>
        </li>; })}</ul> : <p className="mt-4 text-sm text-muted-foreground">Nothing waiting for review.</p>}</div>

    <div><h2 className="font-display text-xl font-bold">VIEW BONUS · approved creator posts</h2>
      <p className="mt-2 text-xs text-muted-foreground">Check views 7 days after posting. Only the highest bracket counts; raising it adds the difference.</p>
      {d.approved.length ? <ul className="mt-4 list-none divide-y divide-border border-y border-border">{d.approved.map(s => <li key={s.id} className="py-4">
        <p className="text-sm font-semibold">{s.name} · {contentLabel(s.content_type)}{s.featured ? " · Featured" : ""}</p>
        <a href={s.url} target="_blank" rel="noreferrer" className="mt-1 block break-all text-sm text-primary">{s.url}</a>
        <p className="mt-1 text-xs text-muted-foreground">Approved {s.reviewed_at ? new Date(s.reviewed_at).toLocaleDateString() : "—"} · current bracket: {s.view_bracket ? `${s.view_bracket.toLocaleString("en-IN")}+` : "none"}</p>
        <div className="mt-3 flex flex-wrap gap-2">{VIEW_BRACKETS.map(v => <Button key={v.views} size="sm" variant="outline" disabled={busy || s.view_bracket >= v.views} onClick={() => void run(() => bonus({ data: { id: s.id, bracket: v.views } }))}>{v.label} (+{v.bonus})</Button>)}</div>
      </li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No approved creator posts yet.</p>}
      <form className="mt-6 grid items-end gap-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]" onSubmit={submit(() => void run(() => ofYear({ data: { identifier: coy, value: true } }), () => setCoy("")))}>
        <div className="text-sm text-muted-foreground"><label htmlFor="coy-who">Creator of the Year · {who}</label><input id="coy-who" required className={input} value={coy} onChange={e => setCoy(e.target.value)} /></div>
        <Button type="submit" disabled={busy}>Assign badge</Button>
        <Button type="button" variant="outline" disabled={busy || coy.trim().length < 3} onClick={() => void run(() => ofYear({ data: { identifier: coy, value: false } }), () => setCoy(""))}>Remove badge</Button>
      </form></div>

    <div><h2 className="font-display text-xl font-bold">REWARDS CATALOGUE</h2>
      <form className="mt-5 grid items-end gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-4" onSubmit={submit(() => { const valid = rewardSchema.safeParse(draft); if (!valid.success) { setNote({ ok: false, text: valid.error.issues[0]?.message ?? "Check the reward" }); return; } void run(async () => { await reward({ data: valid.data }); return { ok: true, message: "Reward saved." }; }, () => setDraft(emptyReward)); })}>
        <div className="text-sm text-muted-foreground"><label htmlFor="rw-name">Name</label><input id="rw-name" required maxLength={120} className={input} value={draft.name} onChange={e => setDraft(r => ({ ...r, name: e.target.value }))} /></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="rw-cat">Category</label><input id="rw-cat" required maxLength={60} className={input} value={draft.category} onChange={e => setDraft(r => ({ ...r, category: e.target.value }))} /></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="rw-cost">Cost (Neurons)</label><input id="rw-cost" type="number" min="1" step="1" required className={input} value={draft.cost} onChange={e => setDraft(r => ({ ...r, cost: Math.trunc(e.target.valueAsNumber || 0) }))} /></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="rw-stock">Stock</label><input id="rw-stock" type="number" min="0" step="1" required className={input} value={draft.stock} onChange={e => setDraft(r => ({ ...r, stock: Math.trunc(e.target.valueAsNumber || 0) }))} /></div>
        <div className="text-sm text-muted-foreground sm:col-span-2"><label htmlFor="rw-desc">Description</label><input id="rw-desc" maxLength={500} className={input} value={draft.description} onChange={e => setDraft(r => ({ ...r, description: e.target.value }))} /></div>
        <div className="text-sm text-muted-foreground"><label htmlFor="rw-img">Image link (https, optional)</label><input id="rw-img" type="url" maxLength={500} className={input} value={draft.image_url} onChange={e => setDraft(r => ({ ...r, image_url: e.target.value }))} /></div>
        <div className="flex flex-wrap items-center gap-4"><label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={e => setDraft(r => ({ ...r, active: e.target.checked }))} />Active</label><Button type="submit" disabled={busy}><Save />{draft.id ? "Update" : "Add"} reward</Button>{draft.id && <Button type="button" variant="ghost" onClick={() => setDraft(emptyReward)}>Cancel</Button>}</div>
      </form>
      <ul className="mt-4 list-none divide-y divide-border">{d.rewards.map(r => <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-4"><div className="min-w-0"><p className="font-semibold">{r.name}</p><p className="mt-1 text-sm text-muted-foreground">{r.category} · {r.cost} Neurons · {r.stock} in stock · <span className={r.active ? "text-primary" : ""}>{r.active ? "LIVE" : "HIDDEN"}</span></p></div><Button size="sm" variant="outline" disabled={busy} onClick={() => setDraft({ id: r.id, name: r.name, description: r.description, category: r.category, image_url: r.image_url ?? "", cost: r.cost, stock: r.stock, active: r.active, sort_order: r.sort_order })}>Edit</Button></li>)}</ul></div>

    <div><h2 className="font-display text-xl font-bold">REDEMPTIONS</h2>
      <p className="mt-2 text-xs text-muted-foreground">Stall volunteers mark codes used from Gate check → Reward redemption.</p>
      {d.redemptions.length ? <ul className="mt-4 list-none divide-y divide-border">{d.redemptions.map(r => <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate">{r.name} · {r.reward_name}</p><p className="mt-0.5 font-mono text-xs text-muted-foreground">{r.code} · {new Date(r.created_at).toLocaleString()}</p></div><span className={r.status === "used" ? "text-muted-foreground" : "text-primary"}>{r.status === "used" ? "USED" : "ISSUED"}</span></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No redemptions yet.</p>}</div>

    <div><h2 className="font-display text-xl font-bold">FRAUD WATCH · last 24 hours</h2>
      <p className="mt-2 text-xs text-muted-foreground">Members who gained 300 or more Neurons in the last 24 hours.</p>
      {d.fraud.length ? <ul className="mt-4 list-none divide-y divide-border">{d.fraud.map(f => <li key={f.user_id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-3 text-sm"><div className="min-w-0"><p className="truncate">{f.name || "Name unavailable"} · <span className="font-mono">{f.user_code}</span></p><p className="mt-0.5 text-xs text-muted-foreground">{f.entries} entries · latest {new Date(f.latest).toLocaleString()}</p></div><span className="font-mono font-semibold text-accent">+{f.points}</span></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">No unusual gains.</p>}</div>
  </section>;
}
