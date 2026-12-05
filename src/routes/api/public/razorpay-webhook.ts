import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const webhookSchema = z.object({
  payload: z.object({
    payment: z.object({ entity: z.object({ order_id: z.string().optional() }).optional() }).optional(),
    order: z.object({ entity: z.object({ id: z.string().optional() }).optional() }).optional(),
  }).optional(),
});

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let json: unknown;
        try {
          json = await request.json();
        } catch {
          return Response.json({ ok: false }, { status: 400 });
        }
        const parsed = webhookSchema.safeParse(json);
        const razorpayOrderId = parsed.success
          ? parsed.data.payload?.payment?.entity?.order_id ?? parsed.data.payload?.order?.entity?.id
          : null;
        if (!razorpayOrderId) return Response.json({ ok: true });

        try {
          const { confirmBasicRegistrationOrderByRazorpayId } = await import("@/lib/razorpay.server");
          await confirmBasicRegistrationOrderByRazorpayId(razorpayOrderId);
          const { confirmFestivalBookingByRazorpayId } = await import("@/lib/festival-bookings.server");
          await confirmFestivalBookingByRazorpayId(razorpayOrderId);
          return Response.json({ ok: true });
        } catch (error) {
          console.error("Razorpay webhook confirmation failed", error);
          return Response.json({ ok: false }, { status: 500 });
        }
      },
    },
  },
});
