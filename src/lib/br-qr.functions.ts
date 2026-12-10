import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getBRPassTokens = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ passIds: z.array(z.uuid()).max(1000) }))
  .handler(async ({ data, context }) => {
    const secret = process.env['ADMIN_SESSION_SECRET'];
    if (!secret) throw new Error("QR passes are unavailable");
    if (!data.passIds.length) return [];
    const { data: passes, error } = await context.supabase.from("basic_registration_passes")
      .select("id,status,order_id,basic_registration_orders(status)").eq("buyer_id", context.userId).in("id", data.passIds).limit(1000);
    if (error) throw new Error("QR passes could not load");
    const { signBRPass, isActiveBRPass } = await import("./br-qr.server");
    return (passes ?? []).filter(p => isActiveBRPass(p.status, p.basic_registration_orders?.status ?? ""))
      .map(p => ({ passId: p.id, token: signBRPass(p.id, secret) }));
  });

export const checkBRGate = createServerFn({ method: "POST" })
  .inputValidator(z.object({ night: z.enum(["opening", "star", "pro"]), token: z.string().max(200).optional(), brCode: z.string().trim().min(1).max(80).optional() }).refine(d => Boolean(d.token) !== Boolean(d.brCode), "Provide a QR or BR code"))
  .handler(async ({ data }) => {
    const { requireAdmin } = await import("./admin.server");
    await requireAdmin();
    const { verifyBRPass, isActiveBRPass } = await import("./br-qr.server");
    let passId: string | null = null;
    if (data.token) {
      const secret = process.env['ADMIN_SESSION_SECRET'];
      if (!secret) throw new Error("Gate checking is unavailable");
      passId = verifyBRPass(data.token, secret);
      if (!passId) return { result: "INVALID" as const, brCode: null, holder: null, status: null, scannedAt: null };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let query = supabaseAdmin.from("basic_registration_passes").select("id,br_code,buyer_id,status,basic_registration_orders(status)");
    query = passId ? query.eq("id", passId) : query.eq("br_code", data.brCode ?? "");
    const { data: pass, error } = await query.maybeSingle();
    if (error) throw new Error("Pass could not be checked. Try again.");
    if (!pass) return { result: "INVALID" as const, brCode: data.brCode ?? null, holder: null, status: null, scannedAt: null };
    const { data: profile, error: profileError } = await supabaseAdmin.from("profiles").select("full_name").eq("id", pass.buyer_id).maybeSingle();
    if (profileError) throw new Error("Pass holder could not load. Try again.");
    const details = { brCode: pass.br_code, holder: profile?.full_name ?? "Name unavailable", status: pass.status };
    if (!isActiveBRPass(pass.status, pass.basic_registration_orders?.status ?? "")) return { ...details, result: "NOT PAID" as const, scannedAt: null };
    const { data: checkin, error: insertError } = await supabaseAdmin.from("br_gate_checkins").insert({ pass_id: pass.id, night: data.night }).select("scanned_at").single();
    if (!insertError) return { ...details, result: "VALID" as const, scannedAt: checkin.scanned_at };
    if (insertError.code !== "23505") throw new Error("Check-in could not be saved. Try again.");
    const { data: previous, error: readError } = await supabaseAdmin.from("br_gate_checkins").select("scanned_at").eq("pass_id", pass.id).eq("night", data.night).single();
    if (readError) throw new Error("Earlier check-in could not load. Try again.");
    return { ...details, result: "ALREADY CHECKED IN" as const, scannedAt: previous.scanned_at };
  });
