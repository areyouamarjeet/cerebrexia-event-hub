import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { rewardSchema, WIN_POINTS } from "./neurons";

const ADMIN = "admin";
const identifier = z.string().trim().min(3, "Enter a user ID, BR code or email").max(200);
async function adminDb() {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const getNeuronsAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const db = await adminDb();
  const { eventTargets } = await import("./neurons.server");
  const [pending, approved, rewards, redemptions, fraud, winners, events] = await Promise.all([
    db.from("neuron_submissions").select("id,user_id,kind,content_type,url,referral_link,created_at").eq("status", "pending").order("created_at").limit(200),
    db.from("neuron_submissions").select("id,user_id,content_type,url,featured,view_bracket,reviewed_at").eq("status", "approved").eq("kind", "creator").order("reviewed_at", { ascending: false }).limit(100),
    db.from("neuron_rewards").select("id,name,description,category,image_url,cost,stock,active,sort_order").order("sort_order").order("created_at"),
    db.from("neuron_redemptions").select("id,user_id,reward_name,cost,code,status,created_at,used_at").order("created_at", { ascending: false }).limit(100),
    db.rpc("neuron_fraud_watch", { p_threshold: 300 }),
    db.from("neuron_ledger").select("id,user_id,points,source_ref,created_at").eq("reason", "event_win").order("created_at", { ascending: false }).limit(100),
    eventTargets(),
  ]);
  for (const r of [pending, approved, rewards, redemptions, fraud, winners]) if (r.error) throw new Error("Neurons admin data could not load");
  const ids = [...new Set([...(pending.data ?? []), ...(approved.data ?? []), ...(redemptions.data ?? []), ...(winners.data ?? [])].map(r => r.user_id))];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data, error } = await db.from("profiles").select("id,full_name").in("id", ids);
    if (error) throw new Error("Member names could not load");
    for (const p of data ?? []) names.set(p.id, p.full_name?.trim() || "Name unavailable");
  }
  const named = <T extends { user_id: string }>(rows: T[] | null) => (rows ?? []).map(r => ({ ...r, name: names.get(r.user_id) ?? "Name unavailable" }));
  return { pending: named(pending.data), approved: named(approved.data), rewards: rewards.data ?? [], redemptions: named(redemptions.data), fraud: fraud.data ?? [], winners: named(winners.data), events };
});

export const adminAwardNeurons = createServerFn({ method: "POST" })
  .inputValidator(z.object({ identifier, kind: z.enum(["adjustment", "volunteer"]), points: z.number().int().min(-5000).max(5000), reason: z.string().trim().min(3, "A reason is required").max(200) }).refine(v => v.kind === "volunteer" || v.points !== 0, "Enter the Neurons to add or deduct"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { resolveMember } = await import("./neurons.server");
    const member = await resolveMember(data.identifier);
    if (!member) return { ok: false as const, message: "No member found for that user ID, BR code or email." };
    const args = data.kind === "volunteer"
      ? { p_user: member.id, p_points: 100, p_reason: "volunteer_shift", p_source_ref: data.reason.toLowerCase(), p_created_by: ADMIN, p_note: data.reason }
      : { p_user: member.id, p_points: data.points, p_reason: "admin_adjustment", p_source_ref: crypto.randomUUID(), p_created_by: ADMIN, p_note: data.reason };
    const { data: added, error } = await db.rpc("award_neurons", args);
    if (error) throw new Error("Neurons could not be saved");
    if (!added) return { ok: false as const, message: `${member.name} was already credited for this shift.` };
    return { ok: true as const, message: `${args.p_points > 0 ? "+" : ""}${args.p_points} Neurons recorded for ${member.name}.` };
  });

export const markEventWinner = createServerFn({ method: "POST" })
  .inputValidator(z.object({ identifier, slug: z.string().min(1).max(100), place: z.union([z.literal(1), z.literal(2), z.literal(3)]) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { resolveMember, eventTargets } = await import("./neurons.server");
    if (!(await eventTargets()).some(e => e.slug === data.slug)) return { ok: false as const, message: "Choose an event from the list." };
    const member = await resolveMember(data.identifier);
    if (!member) return { ok: false as const, message: "No member found for that user ID, BR code or email." };
    const { data: existing, error: readError } = await db.from("neuron_ledger").select("id").eq("user_id", member.id).eq("reason", "event_win").like("source_ref", `${data.slug}:%`).limit(1);
    if (readError) throw new Error("Winner could not be saved");
    if (existing.length) return { ok: false as const, message: `${member.name} already has a place recorded for this event.` };
    const { error } = await db.rpc("award_neurons", { p_user: member.id, p_points: WIN_POINTS[data.place], p_reason: "event_win", p_source_ref: `${data.slug}:${data.place}`, p_created_by: ADMIN });
    if (error) throw new Error("Winner could not be saved");
    return { ok: true as const, message: `+${WIN_POINTS[data.place]} Neurons recorded for ${member.name}.` };
  });

export const reviewSubmission = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid(), approve: z.boolean(), featured: z.boolean() }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { data: result, error } = await db.rpc("review_neuron_submission", { p_id: data.id, p_approve: data.approve, p_featured: data.featured, p_admin: ADMIN });
    if (error) throw new Error("Review could not be saved");
    const messages: Record<string, string> = { approved: "Approved and Neurons added.", rejected: "Rejected.", daily_limit: "Not approved: this member already has an approved social post for that day.", already_reviewed: "This post was already reviewed.", not_found: "Submission not found." };
    return { ok: result === "approved" || result === "rejected", message: messages[result ?? ""] ?? "Review could not be saved." };
  });

export const setViewBonus = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid(), bracket: z.union([z.literal(1000), z.literal(10000), z.literal(50000)]) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { data: result, error } = await db.rpc("set_neuron_view_bonus", { p_id: data.id, p_bracket: data.bracket, p_admin: ADMIN });
    if (error) throw new Error("View bonus could not be saved");
    const messages: Record<string, string> = { ok: "View bonus recorded.", unchanged: "A bracket this high is already recorded.", not_approved: "Only approved creator posts can earn a view bonus.", not_found: "Submission not found.", invalid: "Choose a view bracket." };
    return { ok: result === "ok", message: messages[result ?? ""] ?? "View bonus could not be saved." };
  });

export const setCreatorOfYear = createServerFn({ method: "POST" })
  .inputValidator(z.object({ identifier, value: z.boolean() }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { resolveMember } = await import("./neurons.server");
    const member = await resolveMember(data.identifier);
    if (!member) return { ok: false as const, message: "No member found for that user ID, BR code or email." };
    const { error } = await db.from("registration_credentials").update({ creator_of_year: data.value }).eq("user_id", member.id);
    if (error) throw new Error("Creator of the Year could not be saved");
    return { ok: true as const, message: data.value ? `${member.name} is now Creator of the Year.` : `Creator of the Year removed from ${member.name}.` };
  });

export const saveReward = createServerFn({ method: "POST" }).inputValidator(rewardSchema).handler(async ({ data }) => {
  const db = await adminDb();
  const { id, image_url, ...rest } = data;
  const row = { ...rest, image_url: image_url || null };
  const { error } = id ? await db.from("neuron_rewards").update(row).eq("id", id) : await db.from("neuron_rewards").insert(row);
  if (error) throw new Error("Reward could not be saved");
  return { ok: true };
});

export const getScanTargets = createServerFn({ method: "GET" }).handler(async () => {
  await adminDb();
  const { eventTargets, stallTargets } = await import("./neurons.server");
  const [events, stalls] = await Promise.all([eventTargets(), stallTargets()]);
  return { events, stalls };
});

type Scan = { result: "AWARDED" | "ALREADY AWARDED" | "REDEEMED" | "ALREADY USED" | "INVALID"; holder: string | null; detail: string | null; at: string | null };
const redemption = z.object({ result: z.enum(["ok", "already_used", "invalid"]), reward: z.string().optional(), user_id: z.string().optional(), at: z.string().optional() });
export const scanNeurons = createServerFn({ method: "POST" })
  .inputValidator(z.object({ mode: z.enum(["attendance", "stall", "redeem", "lifesaver"]), target: z.string().max(100).optional(), token: z.string().max(200).optional(), code: z.string().trim().min(1).max(200).optional() }).refine(d => Boolean(d.token) !== Boolean(d.code), "Provide a QR or a code"))
  .handler(async ({ data }): Promise<Scan> => {
    const db = await adminDb();
    const { resolveMember, memberName, eventTargets, stallTargets } = await import("./neurons.server");
    const invalid = (detail: string): Scan => ({ result: "INVALID", holder: null, detail, at: null });
    if (data.mode === "redeem") {
      const { data: raw, error } = await db.rpc("use_neuron_redemption", { p_code: data.token ?? data.code ?? "" });
      if (error) throw new Error("Redemption could not be checked");
      const r = redemption.parse(raw);
      if (r.result === "invalid") return invalid("Redemption code not found.");
      return { result: r.result === "ok" ? "REDEEMED" : "ALREADY USED", holder: r.user_id ? await memberName(r.user_id) : null, detail: r.reward ?? null, at: r.at ?? null };
    }
    const targets = data.mode === "lifesaver" ? [] : data.mode === "attendance" ? (await eventTargets()).map(e => ({ id: e.slug, label: e.title })) : (await stallTargets()).map(s => ({ id: s.id, label: s.name }));
    const target = targets.find(t => t.id === data.target);
    if (!target && data.mode !== "lifesaver") return invalid(data.mode === "attendance" ? "Choose an event first." : "Choose a stall first.");
    let member: { id: string; name: string } | null = null;
    if (data.token) {
      const secret = process.env['ADMIN_SESSION_SECRET'];
      if (!secret) throw new Error("Scanning is unavailable");
      const { verifyBRPass } = await import("./br-qr.server");
      const passId = verifyBRPass(data.token, secret);
      if (!passId) return invalid("This QR is not a Cerebrexia pass.");
      const { data: pass, error } = await db.from("basic_registration_passes").select("buyer_id").eq("id", passId).maybeSingle();
      if (error) throw new Error("Pass could not be checked");
      if (pass) member = { id: pass.buyer_id, name: await memberName(pass.buyer_id) };
    } else member = await resolveMember(data.code ?? "");
    if (!member) return invalid("No member found for that pass or code.");
    if (data.mode === "lifesaver" || !target) {
      const { data: result, error } = await db.rpc("award_life_saver", { p_user: member.id });
      if (error) throw new Error("Life Saver bonus could not be saved");
      if (result === "off") return invalid("The Life Saver bonus is switched off.");
      return { result: result === "ok" ? "AWARDED" : "ALREADY AWARDED", holder: member.name, detail: result === "ok" ? "+150 Neurons · Life Saver badge" : "Life Saver badge", at: result === "ok" ? new Date().toISOString() : null };
    }
    const award = data.mode === "attendance" ? { points: 30, reason: "event_attendance" } : { points: 15, reason: "stall_visit" };
    const { data: added, error } = await db.rpc("award_neurons", { p_user: member.id, p_points: award.points, p_reason: award.reason, p_source_ref: target.id, p_created_by: ADMIN });
    if (error) throw new Error("Neurons could not be saved");
    if (added) return { result: "AWARDED", holder: member.name, detail: `+${award.points} Neurons · ${target.label}`, at: new Date().toISOString() };
    const { data: earlier } = await db.from("neuron_ledger").select("created_at").eq("user_id", member.id).eq("reason", award.reason).eq("source_ref", target.id).maybeSingle();
    return { result: "ALREADY AWARDED", holder: member.name, detail: target.label, at: earlier?.created_at ?? null };
  });
