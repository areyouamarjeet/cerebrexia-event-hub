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