import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { bookingInput } from "./festival-registration";
import { startFestivalBooking, confirmFestivalBooking } from "./festival-bookings.server";

export const startFestivalCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(bookingInput)
  .handler(async ({ data, context }) => {
    try { return await startFestivalBooking(data, context.userId); }
    catch (error) { console.error("Festival checkout failed", error); return { status: "error" as const, error: error instanceof Error ? error.message : "Checkout could not open" }; }
  });
export const confirmFestivalPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(z.object({ orderId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    try { return await confirmFestivalBooking(data.orderId, context.userId); }
    catch (error) { console.error("Festival payment confirmation failed", error); return { status: "error" as const, error: error instanceof Error ? error.message : "Payment confirmation failed" }; }
  });
/** Preview only: the charged amount is always recomputed from stored fees and settings at checkout. */
export const previewEventCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth]).inputValidator(z.object({ code: z.string().trim().min(1).max(40), amountPaise: z.number().int().min(1).max(100000000) }))
  .handler(async ({ data, context }) => {
    const { resolvePromo } = await import("./promo.server");
    const { discountRupees } = await import("./festival-config");
    try {
      const resolved = await resolvePromo(data.code, context.userId, "event");
      if (!resolved?.ambassador) return { valid: false as const, error: "That creator code is invalid or inactive." };
      return { valid: true as const, code: resolved.promo.code, discountPaise: Math.round(discountRupees(data.amountPaise / 100, resolved.promo) * 100) };
    } catch (error) { return { valid: false as const, error: error instanceof Error ? error.message : "Code could not be checked" }; }
  });
