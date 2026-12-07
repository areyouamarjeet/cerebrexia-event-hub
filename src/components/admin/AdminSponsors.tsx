import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminListSponsors, deleteSponsor, saveSponsor } from "@/lib/sponsors.functions";
import { sponsorSchema, type Sponsor } from "@/lib/sponsors";
const input = "mt-2 w-full min-w-0 rounded-sm border border-border bg-background px-3 py-2 text-sm focus:border-primary outline-hidden";
type Draft = { id?: string; name: string; tier: string; image_url: string; website_url: string; sort_order: number; active: boolean };
const empty: Draft = { name: "", tier: "Title Sponsor", image_url: "", website_url: "", sort_order: 0, active: true };
export function AdminSponsors() {
  const list = useServerFn(adminListSponsors); const save = useServerFn(saveSponsor); const remove = useServerFn(deleteSponsor); const client = useQueryClient();
  const [items, setItems] = useState<Sponsor[]>([]); const [draft, setDraft] = useState<Draft>(empty); const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const reload = async () => { setItems(await list()); await client.invalidateQueries({ queryKey: ["sponsors"] }); };
  useEffect(() => { void list().then(setItems).catch(() => setErr("Sponsors could not load")); }, [list]);
  async function submit() { setBusy(true); setErr(""); setMsg(""); try { const v = sponsorSchema.safeParse(draft); if (!v.success) throw new Error(v.error.issues[0]?.message ?? "Check the sponsor details"); await save({ data: v.data }); await reload(); setDraft(empty); setMsg("Sponsor saved."); } catch (e) { setErr(e instanceof Error ? e.message : "Sponsor could not be saved"); } finally { setBusy(false); } }
  async function drop(s: Sponsor) { if (!window.confirm(`Remove ${s.name}?`)) return; setBusy(true); try { await remove({ data: { id: s.id } }); await reload(); setMsg("Sponsor removed."); } catch { setErr("Sponsor could not be removed"); } finally { setBusy(false); } }
  const set = (p: Partial<Draft>) => setDraft(d => ({ ...d, ...p }));
  return <section className="py-8">
    <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-display text-xl font-bold">SPONSORS</h2><p className="text-sm text-primary">{items.filter(s => s.active).length} shown on the Sponsors page</p></div>
    <div aria-live="polite">{msg && <p role="status" className="mt-4 text-sm text-primary">{msg}</p>}{err && <p role="alert" className="mt-4 text-sm text-destructive">{err}</p>}</div>
    <form className="mt-6 grid items-end gap-4 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-3" onSubmit={e => { e.preventDefault(); void submit(); }}>
      <label className="text-sm text-muted-foreground">Sponsor name<input className={input} required maxLength={120} value={draft.name} onChange={e => set({ name: e.target.value })} /></label>
      <label className="text-sm text-muted-foreground">Sponsor type<input className={input} list="sponsor-tiers" maxLength={60} value={draft.tier} onChange={e => set({ tier: e.target.value })} /><datalist id="sponsor-tiers"><option>Title Sponsor</option><option>Power Sponsor</option><option>Associate Sponsor</option><option>Partner</option></datalist></label>
      <label className="text-sm text-muted-foreground">Logo image link (https://)<input className={input} type="url" required value={draft.image_url} onChange={e => set({ image_url: e.target.value })} /></label>
      <label className="text-sm text-muted-foreground">Website (optional)<input className={input} type="url" value={draft.website_url} onChange={e => set({ website_url: e.target.value })} /></label>
      <label className="text-sm text-muted-foreground">Display order<input className={input} type="number" min="0" value={draft.sort_order} onChange={e => set({ sort_order: Math.max(0, Math.round(e.target.valueAsNumber || 0)) })} /></label>
      <div className="flex flex-wrap items-center gap-4"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={e => set({ active: e.target.checked })} />Show on site</label><Button disabled={busy} type="submit">{draft.id ? <Save /> : <Plus />}{draft.id ? "Update sponsor" : "Add sponsor"}</Button>{draft.id && <Button type="button" variant="ghost" onClick={() => setDraft(empty)}>Cancel</Button>}</div>
    </form>
    <div className="mt-6 divide-y divide-border">{items.map(s => <article key={s.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
      <div className="flex min-w-0 items-center gap-4"><img src={s.image_url} alt={s.name} className="size-16 shrink-0 rounded-sm bg-muted object-contain" /><div className="min-w-0"><p className="truncate font-semibold">{s.name}</p><p className="text-sm text-muted-foreground">{s.tier} · {s.active ? "Shown" : "Hidden"}</p></div></div>
      <div className="flex gap-2"><Button size="icon" variant="outline" aria-label={`Edit ${s.name}`} onClick={() => setDraft({ ...s, website_url: s.website_url ?? "" })}><Pencil /></Button><Button size="icon" variant="outline" aria-label={`Remove ${s.name}`} disabled={busy} onClick={() => void drop(s)}><Trash2 /></Button></div>
    </article>)}{!items.length && <p className="py-6 text-sm text-muted-foreground">No sponsors yet.</p>}</div>
  </section>;
}
