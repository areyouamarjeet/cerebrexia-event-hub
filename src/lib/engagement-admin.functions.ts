import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

async function adminDb() {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
const when = z.string().datetime();
export const getEngagementAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const db = await adminDb();
  const { readNeuronSettings } = await import("./neurons.server");
  const [s, hunt, drops, windows, predictions, picks] = await Promise.all([
    readNeuronSettings(),
    db.from("neuron_hunt_codes").select("id,label,code,active").order("created_at").limit(500),
    db.from("neuron_drops").select("id,label,code,starts_at,ends_at,max_claims,claims,active").order("created_at", { ascending: false }).limit(200),
    db.from("neuron_double_hours").select("id,label,starts_at,ends_at").order("starts_at").limit(200),
    db.from("neuron_predictions").select("id,title,options,locks_at,status,winner").order("created_at", { ascending: false }).limit(100),
    db.from("neuron_prediction_picks").select("prediction_id").limit(10000),
  ]);
  for (const r of [hunt, drops, windows, predictions, picks]) if (r.error) throw new Error("Engagement data could not load");
  return {
    toggles: { hunt: s.hunt_enabled, drops: s.drops_enabled, squads: s.squads_enabled, double_hours: s.double_hours_enabled, streak: s.streak_enabled, predict: s.predict_enabled, life_saver: s.life_saver_enabled, cards: s.cards_enabled },
    festSet: Boolean(s.fest_start_date && s.fest_end_date),
    hunt: hunt.data ?? [], drops: drops.data ?? [], windows: windows.data ?? [],
    predictions: (predictions.data ?? []).map(p => ({ ...p, picks: (picks.data ?? []).filter(k => k.prediction_id === p.id).length })),
  };
});
export const saveHuntCode = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().uuid().optional(), label: z.string().trim().min(1).max(120), active: z.boolean() })).handler(async ({ data }) => {
  const db = await adminDb();
  const { error } = data.id ? await db.from("neuron_hunt_codes").update({ label: data.label, active: data.active }).eq("id", data.id) : await db.from("neuron_hunt_codes").insert({ label: data.label, active: data.active });
  if (error) throw new Error("Hunt code could not be saved");
  return { ok: true, message: "Hunt code saved." };
});
export const saveDrop = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid().optional(), label: z.string().trim().min(1).max(120), startsAt: when, endsAt: when, maxClaims: z.number().int().min(1).max(100000), active: z.boolean() }).refine(v => v.endsAt > v.startsAt, "The drop must end after it starts"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const row = { label: data.label, starts_at: data.startsAt, ends_at: data.endsAt, max_claims: data.maxClaims, active: data.active };
    const { error } = data.id ? await db.from("neuron_drops").update(row).eq("id", data.id) : await db.from("neuron_drops").insert(row);
    if (error) throw new Error("Drop could not be saved");
    return { ok: true, message: "Mystery Drop saved." };
  });
export const saveDoubleHour = createServerFn({ method: "POST" })
  .inputValidator(z.object({ label: z.string().trim().max(120), startsAt: when, endsAt: when }).refine(v => v.endsAt > v.startsAt, "The window must end after it starts"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { error } = await db.from("neuron_double_hours").insert({ label: data.label, starts_at: data.startsAt, ends_at: data.endsAt });
    if (error) throw new Error("Window could not be saved");
    return { ok: true, message: "Double Neuron Hours window saved." };
  });
export const deleteDoubleHour = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data }) => {
  const db = await adminDb();
  const { error } = await db.from("neuron_double_hours").delete().eq("id", data.id);
  if (error) throw new Error("Window could not be removed");
  return { ok: true, message: "Window removed." };
});
export const createPrediction = createServerFn({ method: "POST" })
  .inputValidator(z.object({ title: z.string().trim().min(2).max(160), options: z.array(z.string().trim().min(1).max(200)).min(2).max(50), locksAt: when }).refine(v => new Set(v.options).size === v.options.length, "Each participant must be listed once"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { error } = await db.from("neuron_predictions").insert({ title: data.title, options: data.options, locks_at: data.locksAt });
    if (error) throw new Error("Prediction could not be saved");
    return { ok: true, message: "Prediction opened." };
  });
export const lockPrediction = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data }) => {
  const db = await adminDb();
  const { error } = await db.from("neuron_predictions").update({ locks_at: new Date().toISOString() }).eq("id", data.id).eq("status", "open");
  if (error) throw new Error("Prediction could not be locked");
  return { ok: true, message: "Predictions locked." };
});
export const settlePrediction = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().uuid(), winner: z.string().min(1).max(200) })).handler(async ({ data }) => {
  const db = await adminDb();
  const { data: count, error } = await db.rpc("settle_neuron_prediction", { p_id: data.id, p_winner: data.winner });
  if (error) throw new Error("Winner could not be saved");
  if (count === -1) return { ok: false, message: "This prediction is already settled." };
  if (count === -2) return { ok: false, message: "Choose the winner from the listed participants." };
  return { ok: true, message: `Winner saved. ${count ?? 0} correct ${count === 1 ? "pick" : "picks"} received +20 Neurons.` };
});
