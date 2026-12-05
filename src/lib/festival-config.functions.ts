import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { configSchema, defaultFestivalConfig, discountRupees, promoSchema } from "./festival-config";
import { quoteRegistration } from "@/components/account/registration";

export const getFestivalConfig = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env['SUPABASE_URL']; const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error("Festival settings are unavailable");
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const headers = new Headers(init?.headers); if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization"); headers.set("apikey", key); return fetch(input, { ...init, headers }); } } });
  const { data, error } = await client.from("festival_configuration").select("config").eq("id", "site").single();
  if (error) throw new Error("Festival settings could not load");
  const config = configSchema.parse(data.config);
  return config.events.length ? config : { ...defaultFestivalConfig(), brFee: config.brFee, stayFee: config.stayFee };
});
export const previewBRQuote = createServerFn({ method: "POST" }).inputValidator(z.object({ quantity: z.number().int().min(1).max(100), code: z.string().trim().max(40) })).handler(async ({ data }) => {
  const { readFestivalConfig } = await import("./festival-config.server");
  const config = await readFestivalConfig();
  const quote = quoteRegistration(data.quantity, config.brFee);
  const code = data.code.toUpperCase();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.from("registration_promo_codes").select("code,discount_type,percent_off,amount_off,active").eq("code", code).eq("active", true).maybeSingle();
  if (result.error) throw new Error("Promo code could not be checked");
  if (!result.data) return { valid: false as const };
  const promo = promoSchema.parse(result.data); const subtotal = quote.subtotal - quote.groupDiscount;
  const discount = discountRupees(subtotal, promo);
  return { valid: true as const, promo, discount, total: subtotal - discount };
});
