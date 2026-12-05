import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { confirmBasicRegistrationOrder, startBasicRegistrationCheckout } from "./razorpay.server";

const checkoutInput = z.object({
  orderId: z.string().uuid(),
  paidQuantity: z.number().int().min(1).max(100),
  promoCode: z.string().trim().max(40).optional(),
});

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Razorpay checkout could not be opened";
}

export const startRazorpayCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(checkoutInput)
  .handler(async ({ data, context }) => {
    try {
      return await startBasicRegistrationCheckout({
        orderId: data.orderId,
        paidQuantity: data.paidQuantity,
        promoCode: data.promoCode ?? null,
        userId: context.userId,
      });
    } catch (error) {
      console.error("Razorpay checkout start failed", error);
      return { status: "error" as const, error: errorMessage(error) };
    }
  });

export const confirmRazorpayOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ orderId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    try {
      return await confirmBasicRegistrationOrder(data.orderId, context.userId);
    } catch (error) {
      console.error("Razorpay order confirmation failed", error);
      return { status: "error" as const, error: errorMessage(error) };
    }
  });
