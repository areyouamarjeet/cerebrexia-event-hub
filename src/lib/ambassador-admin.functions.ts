import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ambassadorLevel, ambassadorLevelNames, codeNameError } from "./neurons";

async function adminDb() {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
const budget = z.object({ issued: z.number(), value_inr: z.number(), discounts_inr: z.number(), cashouts_inr: z.number(), budget_inr: z.number(), used_inr: z.number(), percent: z.number().nullable() });

export const getAmbassadorAdmin = createServerFn({ method: "GET" }).handler(async () => {
  const db = await adminDb();
  const { readNeuronSettings, memberNames } = await import("./neurons.server");
  const { ID_BUCKET } = await import("./festival-registration");
  const [settings, apps, ambassadors, codes, uses, cashouts, rawBudget] = await Promise.all([
    readNeuronSettings(),
    db.from("ambassador_applications").select("*").order("created_at", { ascending: false }).limit(200),
    db.from("ambassadors").select("user_id,code,top3,fulfilled_levels,approved_at").order("approved_at").limit(1000),
    db.from("registration_promo_codes").select("code,active,custom_discount,discount_type,percent_off,amount_off,max_off").not("ambassador_id", "is", null).limit(1000),
    db.from("ambassador_code_uses").select("ambassador_id,item_type,status").limit(10000),
    db.from("neuron_cashouts").select("id,user_id,points,method,payout_detail,value_inr,status,admin_note,created_at").order("created_at", { ascending: false }).limit(200),
    db.rpc("neuron_creator_budget"),
  ]);
  for (const r of [apps, ambassadors, codes, uses, cashouts, rawBudget]) if (r.error) throw new Error("Ambassador data could not load");
  const names = await memberNames([...(ambassadors.data ?? []).map(a => a.user_id), ...(cashouts.data ?? []).map(c => c.user_id)]);
  const applications = await Promise.all((apps.data ?? []).map(async a => {
    // Short-lived private link; the ID file itself is never public.
    const signed = a.status === "pending" ? await db.storage.from(ID_BUCKET).createSignedUrl(a.id_proof_path, 600) : null;
    return { ...a, idUrl: signed?.data?.signedUrl ?? null };
  }));
  return {
    settings: { neuron_value_inr: Number(settings.neuron_value_inr), ambassador_discount_percent: settings.ambassador_discount_percent, ambassador_discount_cap_inr: Number(settings.ambassador_discount_cap_inr), fest_start_date: settings.fest_start_date ?? "", fest_end_date: settings.fest_end_date ?? "", creator_budget_inr: Number(settings.creator_budget_inr), cashout_min_neurons: settings.cashout_min_neurons },
    applications,
    ambassadors: (ambassadors.data ?? []).map(a => {
      const mine = (uses.data ?? []).filter(u => u.ambassador_id === a.user_id);
      const paidBr = mine.filter(u => u.item_type === "br" && u.status === "paid").length;
      const code = (codes.data ?? []).find(c => c.code === a.code);
      return { userId: a.user_id, name: names.get(a.user_id) ?? "Name unavailable", code: a.code, top3: a.top3, fulfilled: a.fulfilled_levels, uses: mine.filter(u => u.status !== "reversed").length, paidBr, paidEvents: mine.filter(u => u.item_type === "event" && u.status === "paid").length, level: ambassadorLevel(paidBr, a.top3).level.name,
        active: code?.active ?? false, custom: code?.custom_discount ?? false, discountType: code?.discount_type === "amount" ? "amount" as const : "percentage" as const, percentOff: code?.percent_off ?? 0, amountOff: Number(code?.amount_off ?? 0), maxOff: code?.max_off == null ? null : Number(code.max_off) };
    }),
    cashouts: (cashouts.data ?? []).map(c => ({ ...c, value_inr: c.value_inr == null ? null : Number(c.value_inr), name: names.get(c.user_id) ?? "Name unavailable" })),
    budget: budget.parse(rawBudget.data),
  };
});

export const reviewApplication = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid(), approve: z.boolean(), code: z.string().trim().max(12), note: z.string().trim().max(500) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    if (!data.approve) {
      const { data: rows, error } = await db.from("ambassador_applications").update({ status: "rejected", admin_note: data.note || null, reviewed_at: new Date().toISOString() }).eq("id", data.id).eq("status", "pending").select("id");
      if (error) throw new Error("Application could not be saved");
      return rows.length ? { ok: true, message: "Application rejected." } : { ok: false, message: "This application was already reviewed." };
    }
    const nameError = /^[A-Za-z0-9]{4,12}$/.test(data.code) ? null : codeNameError(data.code);
    if (nameError) return { ok: false, message: nameError };
    const { data: result, error } = await db.rpc("approve_ambassador", { p_app: data.id, p_code: data.code, p_note: data.note });
    if (error) throw new Error("Application could not be saved");
    const messages: Record<string, string> = { approved: `Approved. Creator code ${data.code.toUpperCase()} is live.`, code_taken: "That code name is already in use. Choose another.", invalid_code: "Use 4–12 letters or digits for the code.", already_reviewed: "This application was already reviewed.", not_found: "Application not found." };
    return { ok: result === "approved", message: messages[result ?? ""] ?? "Application could not be saved." };
  });

export const updateAmbassadorCode = createServerFn({ method: "POST" })
  .inputValidator(z.object({ userId: z.string().uuid(), active: z.boolean(), custom: z.boolean(), discountType: z.enum(["percentage", "amount"]), percentOff: z.number().int().min(0).max(100), amountOff: z.number().min(0).max(100000), maxOff: z.number().min(0).max(100000).nullable() })
    .refine(v => !v.custom || (v.discountType === "percentage" ? v.percentOff > 0 : v.amountOff > 0), "Enter a discount above zero for the override"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { error } = await db.from("registration_promo_codes").update({ active: data.active, custom_discount: data.custom, discount_type: data.discountType, percent_off: data.percentOff, amount_off: data.amountOff, max_off: data.discountType === "percentage" ? data.maxOff : null }).eq("ambassador_id", data.userId);
    if (error) throw new Error("Code could not be saved");
    return { ok: true, message: "Creator code saved." };
  });

export const renameAmbassadorCode = createServerFn({ method: "POST" })
  .inputValidator(z.object({ userId: z.string().uuid(), code: z.string().trim().min(4).max(12) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { data: result, error } = await db.rpc("rename_ambassador_code", { p_user: data.userId, p_code: data.code });
    if (error) throw new Error("Code could not be renamed");
    const messages: Record<string, string> = { ok: "Code renamed.", code_taken: "That code name is already in use.", invalid_code: "Use 4–12 letters or digits for the code.", not_found: "Ambassador not found." };
    return { ok: result === "ok", message: messages[result ?? ""] ?? "Code could not be renamed." };
  });

export const setAmbassadorFlags = createServerFn({ method: "POST" })
  .inputValidator(z.object({ userId: z.string().uuid(), top3: z.boolean(), fulfilled: z.array(z.enum(ambassadorLevelNames)).max(4) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { error } = await db.from("ambassadors").update({ top3: data.top3, fulfilled_levels: [...new Set(data.fulfilled)] }).eq("user_id", data.userId);
    if (error) throw new Error("Ambassador could not be saved");
    return { ok: true, message: "Ambassador updated." };
  });

export const reviewCashout = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().uuid(), approve: z.boolean(), note: z.string().trim().max(500) }))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const { data: result, error } = await db.rpc("review_neuron_cashout", { p_id: data.id, p_approve: data.approve, p_note: data.note });
    if (error) throw new Error("Cash-out could not be saved");
    const messages: Record<string, string> = {
      approved: "Approved. The Neurons were deducted — send the voucher now.", rejected: "Request rejected. No Neurons were deducted.", no_budget: "Blocked: set a creator payout budget first.",
      over_budget: "Blocked: the creator payout budget is used up.", insufficient: "Blocked: this member no longer has enough Neurons.", already_reviewed: "This request was already reviewed.", not_found: "Request not found.",
    };
    return { ok: result === "approved" || result === "rejected", message: messages[result ?? ""] ?? "Cash-out could not be saved." };
  });

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal(""));
const toggles = { hunt_enabled: z.boolean(), drops_enabled: z.boolean(), squads_enabled: z.boolean(), double_hours_enabled: z.boolean(), streak_enabled: z.boolean(), predict_enabled: z.boolean(), life_saver_enabled: z.boolean(), cards_enabled: z.boolean() };
export const saveNeuronSettings = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    neuron_value_inr: z.number().gt(0).max(100), ambassador_discount_percent: z.number().int().min(1).max(100), ambassador_discount_cap_inr: z.number().min(0).max(100000),
    fest_start_date: date, fest_end_date: date, creator_budget_inr: z.number().min(0).max(100000000), cashout_min_neurons: z.number().int().min(1).max(10000000), ...toggles,
  }).partial().refine(v => !v.fest_start_date || !v.fest_end_date || v.fest_start_date <= v.fest_end_date, "The fest end date must be on or after the start date"))
  .handler(async ({ data }) => {
    const db = await adminDb();
    const row = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined).map(([k, v]) => [k, v === "" ? null : v]));
    const { error } = await db.from("neuron_settings").update({ ...row, updated_at: new Date().toISOString() }).eq("id", "site");
    if (error) throw new Error("Settings could not be saved");
    return { ok: true, message: "Settings saved." };
  });
