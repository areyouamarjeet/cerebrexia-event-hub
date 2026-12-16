import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { readFestivalConfig } from "./festival-config.server";
import type { NeuronSettings } from "./neurons";

/** Finds a member by festival user ID (CRX-…), BR code (BR-…) or email. */
export async function resolveMember(identifier: string): Promise<{ id: string; name: string } | null> {
  const value = identifier.trim();
  if (!value) return null;
  let id: string | null = null;
  if (/^BR-/i.test(value)) {
    const { data, error } = await supabaseAdmin.from("basic_registration_passes").select("buyer_id").eq("br_code", value.toUpperCase()).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.buyer_id ?? null;
  } else if (value.includes("@")) {
    const { data, error } = await supabaseAdmin.from("profiles").select("id").eq("email", value.toLowerCase()).limit(1).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.id ?? null;
  } else {
    const { data, error } = await supabaseAdmin.from("registration_credentials").select("user_id").eq("user_code", value.toUpperCase()).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.user_id ?? null;
  }
  if (!id) return null;
  return { id, name: await memberName(id) };
}
export async function memberName(id: string) {
  const { data } = await supabaseAdmin.from("profiles").select("full_name").eq("id", id).maybeSingle();
  return data?.full_name?.trim() || "Name unavailable";
}
export async function eventTargets() {
  const config = await readFestivalConfig();
  return config.events.flatMap(e => e.variants.map(v => ({ slug: v.slug, title: v.label ? `${e.title} · ${v.label}` : e.title })));
}
export async function stallTargets() {
  const { data, error } = await supabaseAdmin.from("sponsors").select("id,name").eq("active", true).order("sort_order").order("created_at");
  if (error) throw new Error("Stalls could not load");
  return data ?? [];
}

export async function readNeuronSettings() {
  const { data, error } = await supabaseAdmin.from("neuron_settings").select("*").eq("id", "site").single();
  if (error) throw new Error("Neurons settings could not load");
  return data;
}
/** The settings that are safe to show to everyone; the payout budget stays private. */
export async function publicNeuronSettings(): Promise<NeuronSettings> {
  const s = await readNeuronSettings();
  let doubleNow = false;
  if (s.double_hours_enabled) {
    const now = new Date().toISOString();
    const { data } = await supabaseAdmin.from("neuron_double_hours").select("id").lte("starts_at", now).gt("ends_at", now).limit(1);
    doubleNow = Boolean(data?.length);
  }
  return {
    valueInr: Number(s.neuron_value_inr), discountPercent: s.ambassador_discount_percent, discountCapInr: Number(s.ambassador_discount_cap_inr),
    festStart: s.fest_start_date, festEnd: s.fest_end_date, cashoutMin: s.cashout_min_neurons, doubleNow,
    features: { hunt: s.hunt_enabled, drops: s.drops_enabled, squads: s.squads_enabled, double_hours: s.double_hours_enabled, streak: s.streak_enabled, predict: s.predict_enabled, life_saver: s.life_saver_enabled, cards: s.cards_enabled },
  };
}
export async function memberNames(ids: string[]) {
  const names = new Map<string, string>();
  const unique = [...new Set(ids)];
  if (!unique.length) return names;
  const { data, error } = await supabaseAdmin.from("profiles").select("id,full_name").in("id", unique);
  if (error) throw new Error("Member names could not load");
  for (const p of data ?? []) names.set(p.id, p.full_name?.trim() || "Name unavailable");
  return names;
}
