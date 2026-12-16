import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ambassadorLevel, applicationSchema, codeNameError } from "./neurons";

const discount = z.object({ result: z.string(), discount_type: z.enum(["percentage", "amount"]).optional(), percent_off: z.number().optional(), amount_off: z.number().optional(), max_off: z.number().nullable().optional() });
export const getMyAmbassador = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const uid = context.userId;
  const [application, role, cashouts, balance] = await Promise.all([
    context.supabase.from("ambassador_applications").select("status,admin_note,desired_code,created_at").eq("user_id", uid).maybeSingle(),
    context.supabase.rpc("has_role", { _user_id: uid, _role: "ambassador" }),
    context.supabase.from("neuron_cashouts").select("id,points,method,status,value_inr,admin_note,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(20),
    context.supabase.from("neuron_balances").select("balance").eq("user_id", uid).maybeSingle(),
  ]);
  if (application.error || role.error || cashouts.error || balance.error) throw new Error("Your ambassador details could not load");
  const base = { application: application.data, cashouts: cashouts.data ?? [], balance: balance.data?.balance ?? 0 };
  // The role is checked as the signed-in member before any privileged read.
  if (role.data !== true) return { ...base, dashboard: null };
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: amb, error } = await db.from("ambassadors").select("code,top3,fulfilled_levels").eq("user_id", uid).maybeSingle();
  if (error) throw new Error("Your ambassador details could not load");
  if (!amb) return { ...base, dashboard: null };
  const [code, uses, earned, resolved] = await Promise.all([
    db.from("registration_promo_codes").select("active").eq("code", amb.code).single(),
    db.from("ambassador_code_uses").select("item_type,status").eq("ambassador_id", uid).limit(5000),
    db.from("neuron_ledger").select("points").eq("user_id", uid).in("reason", ["ambassador_code_br", "ambassador_code_event", "ambassador_code_reversal"]).limit(5000),
    db.rpc("resolve_ambassador_code", { p_code: amb.code, p_buyer: null as unknown as string, p_item_type: "br" }),
  ]);
  if (code.error || uses.error || earned.error) throw new Error("Your ambassador details could not load");
  const rows = uses.data ?? [];
  const paidBr = rows.filter(u => u.item_type === "br" && u.status === "paid").length;
  const d = discount.safeParse(resolved.data);
  const terms = d.success && d.data.result === "ok" ? d.data : null;
  return { ...base, dashboard: {
    code: amb.code, active: code.data.active,
    discount: !terms ? "Paused" : terms.discount_type === "amount" ? `₹${terms.amount_off ?? 0} off` : `${terms.percent_off ?? 0}% off${terms.max_off != null ? `, up to ₹${terms.max_off}` : ""}`,
    uses: rows.filter(u => u.status !== "reversed").length, paidBr, paidEvents: rows.filter(u => u.item_type === "event" && u.status === "paid").length,
    neuronsFromCode: (earned.data ?? []).reduce((sum, l) => sum + l.points, 0),
    level: ambassadorLevel(paidBr, amb.top3).level.name, top3: amb.top3, fulfilled: amb.fulfilled_levels,
  } };
});

export const applyAmbassador = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(applicationSchema)
  .handler(async ({ data, context }) => {
    const uid = context.userId;
    const fail = (error: string) => ({ ok: false as const, error });
    const nameError = codeNameError(data.desiredCode);
    if (nameError) return fail(nameError);
    if (!data.idProofPath.startsWith(`${uid}/`) || data.idProofPath.includes("..")) return fail("Upload your college ID again.");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { ID_BUCKET, MAX_ID_BYTES, validIdBytes } = await import("./festival-registration");
    const { data: file, error: fileError } = await db.storage.from(ID_BUCKET).download(data.idProofPath);
    if (fileError || !file || file.size > MAX_ID_BYTES || !validIdBytes(new Uint8Array(await file.arrayBuffer()))) return fail("Your college ID must be a valid image or PDF under 5 MB.");
    const [existing, taken] = await Promise.all([
      db.from("ambassador_applications").select("id,status").eq("user_id", uid).maybeSingle(),
      db.from("registration_promo_codes").select("code").eq("code", data.desiredCode).maybeSingle(),
    ]);
    if (existing.error || taken.error) throw new Error("Application could not be saved");
    if (taken.data) return fail("That code name is already taken. Choose another.");
    if (existing.data && existing.data.status !== "rejected") return fail(existing.data.status === "approved" ? "You are already an ambassador." : "Your application is already in review.");
    const row = {
      user_id: uid, full_name: data.fullName, college: data.college, course_year: data.courseYear, city: data.city, phone: data.phone, email: data.email.toLowerCase(),
      instagram_handle: data.instagramHandle.replace(/^@/, ""), instagram_followers: data.instagramFollowers,
      youtube_channel: data.youtubeChannel || null, youtube_subscribers: data.youtubeChannel ? data.youtubeSubscribers : null,
      id_proof_path: data.idProofPath, pitch: data.pitch, desired_code: data.desiredCode, status: "pending", admin_note: null, reviewed_at: null, created_at: new Date().toISOString(),
    };
    const { error } = existing.data ? await db.from("ambassador_applications").update(row).eq("id", existing.data.id).eq("status", "rejected") : await db.from("ambassador_applications").insert(row);
    if (error) throw new Error("Application could not be saved");
    return { ok: true as const, error: null };
  });

export const requestCashout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ points: z.number().int().min(1).max(10000000), method: z.enum(["amazon", "upi"]), detail: z.string().trim().min(3, "Enter where to send the voucher").max(200) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("request_neuron_cashout", { p_user: context.userId, p_points: data.points, p_method: data.method, p_detail: data.detail });
    if (error) throw new Error("Cash-out request could not be saved");
    const messages: Record<string, string> = {
      ok: "Request sent. Organisers will review it.", not_eligible: "Cash-out is only for ambassadors and approved creators.", too_early: "Cash-out opens after the fest ends.",
      below_minimum: "That is below the minimum cash-out.", insufficient: "You don't have that many Neurons.", pending_exists: "You already have a request in review.",
    };
    return { ok: result === "ok", message: messages[result ?? ""] ?? "Cash-out request could not be saved." };
  });
