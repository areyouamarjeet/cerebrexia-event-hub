import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { promoSchema, type ManagedPromo } from "./festival-config";

const resolvedCode = z.object({ result: z.string(), code: z.string().optional(), discount_type: z.enum(["percentage", "amount"]).optional(), percent_off: z.number().optional(), amount_off: z.number().optional(), max_off: z.number().nullable().optional() });
const CODE_ERRORS: Record<string, string> = {
  own_code: "You can't use your own creator code.",
  already_used: "You have already used a creator code for this type of registration.",
  inactive: "This creator code is paused.",
};
/**
 * Looks up a code in the stored promo list. Ordinary promo codes apply to Basic Registration only.
 * Creator codes take their discount from admin settings (or an admin override), never from the creator or the browser.
 * Returns null for unknown or inactive codes; throws a readable message when a buyer may not use a creator code.
 */
export async function resolvePromo(rawCode: string, buyerId: string | null, itemType: "br" | "event", orderRef?: string): Promise<{ promo: ManagedPromo; ambassador: boolean } | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const { data: row, error } = await supabaseAdmin.from("registration_promo_codes").select("code,discount_type,percent_off,amount_off,active,ambassador_id").eq("code", code).maybeSingle();
  if (error) throw new Error("Promo code could not be checked");
  if (!row) return null;
  if (!row.ambassador_id) {
    if (!row.active || itemType !== "br") return null;
    return { promo: promoSchema.parse({ code: row.code, discount_type: row.discount_type, percent_off: row.percent_off, amount_off: row.amount_off, active: row.active }), ambassador: false };
  }
  const { data: raw, error: resolveError } = await supabaseAdmin.rpc("resolve_ambassador_code", { p_code: code, p_buyer: buyerId as string, p_item_type: itemType, ...(orderRef ? { p_order_ref: orderRef } : {}) });
  if (resolveError) throw new Error("Creator code could not be checked");
  const r = resolvedCode.parse(raw);
  if (r.result !== "ok") { const message = CODE_ERRORS[r.result]; if (message) throw new Error(message); return null; }
  return { promo: promoSchema.parse({ code: r.code, discount_type: r.discount_type, percent_off: r.percent_off, amount_off: r.amount_off, active: true, max_off: r.max_off ?? null }), ambassador: true };
}
export async function recordCodeUse(code: string, buyerId: string, itemType: "br" | "event", orderRef: string, discountPaise: number) {
  const { data, error } = await supabaseAdmin.rpc("record_ambassador_code_use", { p_code: code, p_buyer: buyerId, p_item_type: itemType, p_order_ref: orderRef, p_discount_paise: discountPaise });
  if (error) throw new Error("Creator code could not be applied");
  if (data !== "ok") throw new Error(CODE_ERRORS[data ?? ""] ?? "That creator code is invalid or inactive.");
}
