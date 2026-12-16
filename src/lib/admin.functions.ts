import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { configSchema, promoSchema } from "./festival-config";
export const adminStatus = createServerFn({ method: "GET" }).handler(async () => { const { adminSession } = await import("./admin.server"); return { unlocked: Boolean((await adminSession()).data.unlocked) }; });
export const unlockAdmin = createServerFn({ method: "POST" }).inputValidator(z.object({ password: z.string().max(200) })).handler(async ({ data }) => {
  const expected = process.env['ADMIN_PASSWORD'];
  if (!expected) throw new Error("Admin access is not configured");
  const { adminSession, passwordMatches, loginAttemptKey } = await import("./admin.server");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: allowed, error } = await supabaseAdmin.rpc("consume_admin_attempt", { p_key: loginAttemptKey(expected) });
  if (error) throw new Error("Admin access is unavailable");
  if (!allowed) return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  if (!passwordMatches(data.password, expected)) return { ok: false, error: "Incorrect password" };
  await (await adminSession()).update({ unlocked: true }); return { ok: true, error: null };
});
export const lockAdmin = createServerFn({ method: "POST" }).handler(async () => { const { adminSession } = await import("./admin.server"); await (await adminSession()).clear(); return { ok: true }; });
export const getAdminData = createServerFn({ method: "GET" }).handler(async () => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { readFestivalConfig } = await import("./festival-config.server");
  const [config, promos] = await Promise.all([readFestivalConfig(), supabaseAdmin.from("registration_promo_codes").select("code,discount_type,percent_off,amount_off,active").is("ambassador_id", null).order("code")]);
  if (promos.error) throw new Error("Promo codes could not load");
  return { config, promos: (promos.data ?? []).map(p => promoSchema.parse(p)) };
});
export const saveAdminConfig = createServerFn({ method: "POST" }).inputValidator(configSchema).handler(async ({ data }) => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("festival_configuration").update({ config: data, updated_at: new Date().toISOString() }).eq("id", "site");
  if (error) throw new Error("Settings could not be saved"); return { ok: true };
});
export const saveAdminPromo = createServerFn({ method: "POST" }).inputValidator(promoSchema).handler(async ({ data }) => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("registration_promo_codes").upsert({ code: data.code, discount_type: data.discount_type, percent_off: data.percent_off, amount_off: data.amount_off, active: data.active });
  if (error) throw new Error("Promo code could not be saved"); return { ok: true };
});
