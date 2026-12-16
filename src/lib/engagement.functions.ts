import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** The signed-in member's state for every engagement feature that is switched on. */
export const getMyEngagement = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const uid = context.userId;
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { publicNeuronSettings, memberNames } = await import("./neurons.server");
  const settings = await publicNeuronSettings();
  const f = settings.features;
  const { data: ledger, error } = await db.from("neuron_ledger").select("reason,source_ref").eq("user_id", uid).in("reason", ["daily_streak", "neural_hunt", "life_saver"]).limit(1000);
  if (error) throw new Error("Your activity could not load");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const days = new Set((ledger ?? []).filter(l => l.reason === "daily_streak").map(l => l.source_ref));
  let streak = 0;
  const cursor = new Date(`${today}T00:00:00Z`);
  if (!days.has(today)) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (days.has(cursor.toISOString().slice(0, 10))) { streak += 1; cursor.setUTCDate(cursor.getUTCDate() - 1); }
  const inFest = Boolean(settings.festStart && settings.festEnd && today >= settings.festStart && today <= settings.festEnd);

  let hunt = { found: 0, total: 0 };
  if (f.hunt) {
    const { data: codes } = await db.from("neuron_hunt_codes").select("id").eq("active", true).limit(1000);
    const found = new Set((ledger ?? []).filter(l => l.reason === "neural_hunt").map(l => l.source_ref));
    hunt = { total: codes?.length ?? 0, found: (codes ?? []).filter(c => found.has(c.id)).length };
  }
  let squad: { name: string; inviteCode: string; completed: boolean; members: { name: string; paid: boolean }[] } | null = null;
  if (f.squads) {
    const { data: mine } = await db.from("neuron_squad_members").select("squad_id").eq("user_id", uid).maybeSingle();
    if (mine) {
      const [{ data: row }, { data: members }] = await Promise.all([
        db.from("neuron_squads").select("name,invite_code,completed_at").eq("id", mine.squad_id).single(),
        db.from("neuron_squad_members").select("user_id").eq("squad_id", mine.squad_id).order("joined_at"),
      ]);
      const ids = (members ?? []).map(m => m.user_id);
      const [names, { data: paid }] = await Promise.all([memberNames(ids), db.from("basic_registration_orders").select("buyer_id").eq("status", "paid").in("buyer_id", ids)]);
      const paidIds = new Set((paid ?? []).map(p => p.buyer_id));
      if (row) squad = { name: row.name, inviteCode: row.invite_code, completed: Boolean(row.completed_at), members: ids.map(id => ({ name: names.get(id) ?? "Member", paid: paidIds.has(id) })) };
    }
  }
  let predictions: { id: string; title: string; options: string[]; locksAt: string; open: boolean; winner: string | null; myPick: string | null }[] = [];
  if (f.predict) {
    const [{ data: rows }, { data: picks }] = await Promise.all([
      db.from("neuron_predictions").select("id,title,options,locks_at,status,winner").order("created_at", { ascending: false }).limit(30),
      db.from("neuron_prediction_picks").select("prediction_id,pick").eq("user_id", uid).limit(500),
    ]);
    const mine = new Map((picks ?? []).map(p => [p.prediction_id, p.pick]));
    predictions = (rows ?? []).map(p => ({ id: p.id, title: p.title, options: p.options, locksAt: p.locks_at, open: p.status === "open" && new Date(p.locks_at).getTime() > Date.now(), winner: p.winner, myPick: mine.get(p.id) ?? null }));
  }
  return {
    features: f, doubleNow: settings.doubleNow,
    streak: { length: streak, checkedToday: days.has(today), inFest },
    hunt, hunter: f.hunt && hunt.total > 0 && hunt.found === hunt.total,
    lifeSaver: (ledger ?? []).some(l => l.reason === "life_saver"),
    squad, predictions,
  };
});

const checkin = z.object({ result: z.enum(["ok", "off", "outside", "already"]), streak: z.number().optional(), bonus: z.boolean().optional() });
export const dailyCheckIn = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("neuron_daily_checkin", { p_user: context.userId });
  if (error) throw new Error("Check-in failed");
  const r = checkin.parse(data);
  const messages = { ok: r.bonus ? "Checked in! 7-day streak bonus unlocked: +100 Neurons." : `Checked in! Day ${r.streak ?? 1} of your streak.`, off: "Daily check-in is not running right now.", outside: "Daily check-in opens during the fest.", already: "You've already checked in today." };
  return { ok: r.result === "ok", message: messages[r.result] };
});

const scan = z.object({ result: z.enum(["ok", "already", "off", "not_started", "ended", "full", "invalid"]), kind: z.enum(["hunt", "drop"]).optional(), label: z.string().optional(), points: z.number().nullable().optional(), found: z.number().optional(), total: z.number().optional() });
export const claimScan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: z.string().trim().min(4).max(40).regex(/^[A-Za-z0-9]+$/) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("claim_neuron_scan", { p_user: context.userId, p_code: data.code });
    if (error) throw new Error("Code could not be checked");
    const r = scan.parse(raw);
    const hunt = r.kind === "hunt" ? ` ${r.found ?? 0} of ${r.total ?? 0} found.` : "";
    const messages = {
      ok: `+${r.points ?? 0} Neurons · ${r.label ?? ""}.${hunt}`, already: `You've already claimed this one.${hunt}`,
      off: "This code isn't active right now.", not_started: "This drop hasn't started yet.", ended: "This drop has ended.", full: "This drop has been fully claimed.", invalid: "That code wasn't recognised.",
    };
    return { result: r.result, ok: r.result === "ok", message: messages[r.result] };
  });

const squadMessages: Record<string, string> = { ok: "Done! Your squad is updated.", off: "Synapse Squads are not running right now.", in_squad: "You're already in a squad.", invalid: "That invite code wasn't recognised.", full: "That squad already has 5 members." };
export const createSquad = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ name: z.string().trim().min(2).max(40) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("create_neuron_squad", { p_user: context.userId, p_name: data.name });
    if (error) throw new Error("Squad could not be created");
    return { ok: result === "ok", message: squadMessages[result ?? ""] ?? "Squad could not be created." };
  });
export const joinSquad = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ code: z.string().trim().min(4).max(20).regex(/^[A-Za-z0-9]+$/) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("join_neuron_squad", { p_user: context.userId, p_code: data.code });
    if (error) throw new Error("Squad could not be joined");
    return { ok: result === "ok", message: squadMessages[result ?? ""] ?? "Squad could not be joined." };
  });
export const pickPrediction = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.string().uuid(), pick: z.string().min(1).max(200) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("pick_neuron_prediction", { p_user: context.userId, p_id: data.id, p_pick: data.pick });
    if (error) throw new Error("Prediction could not be saved");
    const messages: Record<string, string> = { ok: "Prediction saved.", off: "Predict & Win is not running right now.", locked: "Predictions for this event are locked.", invalid: "Choose one of the listed options." };
    return { ok: result === "ok", message: messages[result ?? ""] ?? "Prediction could not be saved." };
  });
