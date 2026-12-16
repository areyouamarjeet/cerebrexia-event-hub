import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { bookingInput, bookingFeePaise, hasPaidBR, validateAnswers, ID_BUCKET, MAX_ID_BYTES, validIdBytes, type BookingInput } from "./festival-registration";
import { readFestivalConfig } from "./festival-config.server";
import { razorpay, razorpayEnv } from "./razorpay.server";
import { discountRupees } from "./festival-config";
import { recordCodeUse, resolvePromo } from "./promo.server";

const orderSchema = z.object({ id: z.string(), amount: z.number().int(), amount_paid: z.number().int(), currency: z.string(), status: z.string() });
const paymentSchema = z.object({ id: z.string(), status: z.string(), amount: z.number().int(), currency: z.string() });

async function readBooking(id: string, userId?: string) {
  const { data, error } = await supabaseAdmin.from("festival_bookings").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data || (userId && data.buyer_id !== userId)) throw new Error("Booking not found");
  return data;
}
export async function confirmFestivalBooking(id: string, userId?: string) {
  const booking = await readBooking(id, userId);
  if (booking.status === "confirmed" && booking.total_paise === 0) return { status: "confirmed" as const, orderId: id };
  if (booking.status === "paid") return { status: "paid" as const, orderId: id };
  if (!booking.razorpay_order_id) return { status: "pending" as const, orderId: id };
  const order = orderSchema.parse(await razorpay(`orders/${booking.razorpay_order_id}`));
  if (order.id !== booking.razorpay_order_id || order.amount !== booking.total_paise || order.currency !== booking.currency) throw new Error("Payment amount does not match this booking");
  let paid = order.status === "paid" && order.amount_paid === booking.total_paise;
  if (!paid && order.status === "attempted") {
    const payments = z.object({ items: z.array(paymentSchema) }).parse(await razorpay(`orders/${order.id}/payments`));
    const authorized = payments.items.find(p => p.status === "authorized" && p.amount === booking.total_paise && p.currency === booking.currency);
    if (authorized) {
      const capture = paymentSchema.parse(await razorpay(`payments/${authorized.id}/capture`, { method: "POST", body: { amount: booking.total_paise, currency: booking.currency } }));
      paid = capture.status === "captured" && capture.amount === booking.total_paise && capture.currency === booking.currency;
    }
  }
  if (!paid) return { status: "pending" as const, orderId: id };
  const { error } = await supabaseAdmin.from("festival_bookings").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", id).eq("status", "pending");
  if (error) throw error;
  return { status: "paid" as const, orderId: id };
}

export async function startFestivalBooking(raw: BookingInput, userId: string) {
  const input = bookingInput.parse(raw);
  const config = await readFestivalConfig();
  const form = config.events.filter(e => e.active).flatMap(e => e.variants).find(v => v.slug === input.slug)?.form;
  validateAnswers(input.kind, input.slug, input.answers, config);
  let paidBR = false;
  if (input.kind === "event") {
    const [orders, credentials] = await Promise.all([
      supabaseAdmin.from("basic_registration_orders").select("status").eq("buyer_id", userId).eq("status", "paid").limit(1),
      supabaseAdmin.from("registration_credentials").select("payment_status").eq("user_id", userId).maybeSingle(),
    ]);
    if (orders.error) throw orders.error;
    if (credentials.error) throw credentials.error;
    paidBR = hasPaidBR(orders.data ?? [], credentials.data);
  }
  const fee = bookingFeePaise(input.kind, input.slug, input.answers, paidBR, config);
  let promoCode: string | null = null;
  let promoDiscount = 0;
  if (input.promoCode && input.kind === "event" && fee > 0) {
    // Only creator codes apply to events; the discount always comes from stored admin settings.
    const resolved = await resolvePromo(input.promoCode, userId, "event", input.orderId);
    if (!resolved?.ambassador) throw new Error("That creator code is invalid or inactive.");
    promoCode = resolved.promo.code;
    promoDiscount = Math.round(discountRupees(fee / 100, resolved.promo) * 100);
  }
  const amount = fee - promoDiscount;
  const { data: profile, error: profileError } = await supabaseAdmin.from("profiles").select("full_name,college,location,mobile").eq("id", userId).single();
  if (profileError) throw profileError;
  if (!profile.full_name?.trim() || !profile.college?.trim() || !profile.location?.trim() || !profile.mobile) throw new Error("Complete your profile before payment");
  if (input.kind === "accommodation") {
    const { data: passes, error } = await supabaseAdmin.from("basic_registration_passes").select("id").eq("buyer_id", userId).eq("status", "active").limit(1);
    if (error) throw error;
    if (!passes.length) throw new Error("An active paid Basic Registration is required for accommodation");
  } else {
    for (const field of form?.fields ?? []) {
      if (field.type !== "file_upload") continue;
      const path = input.answers[field.entry_id];
      if (!path && !field.required) continue;
      if (typeof path !== "string" || !path.startsWith(`${userId}/`) || path.includes("..")) throw new Error("Upload your college ID proof");
      const { data: file, error } = await supabaseAdmin.storage.from(ID_BUCKET).download(path);
      if (error || !file || file.size > MAX_ID_BYTES || !validIdBytes(new Uint8Array(await file.arrayBuffer()))) throw new Error("ID proof must be a valid image or PDF under 5 MB");
    }
  }
  const { data: existing, error: readError } = await supabaseAdmin.from("festival_bookings").select("*").eq("id", input.orderId).maybeSingle();
  if (readError) throw readError;
  if (existing && (existing.buyer_id !== userId || existing.kind !== input.kind || existing.item_slug !== input.slug || existing.total_paise !== amount || (existing.promo_code ?? null) !== promoCode || JSON.stringify(existing.answers, Object.keys(input.answers).sort()) !== JSON.stringify(input.answers, Object.keys(input.answers).sort()))) throw new Error("Booking details changed; start a new checkout");
  let booking = existing;
  if (!booking) {
    const { data, error } = await supabaseAdmin.from("festival_bookings").insert({ id: input.orderId, buyer_id: userId, kind: input.kind, item_slug: input.slug, item_title: input.kind === "accommodation" ? "Campus accommodation" : form?.title ?? input.slug, answers: input.answers, total_paise: amount, promo_code: promoCode, promo_discount_paise: promoDiscount }).select().single();
    if (error) throw error;
    booking = data;
    if (promoCode) {
      try { await recordCodeUse(promoCode, userId, "event", booking.id, promoDiscount); }
      catch (caught) { await supabaseAdmin.from("festival_bookings").delete().eq("id", booking.id).eq("status", "pending"); throw caught; }
    }
  }
  if (booking.status === "paid") return { status: "paid" as const, orderId: booking.id };
  if (booking.total_paise === 0) {
    const { error } = await supabaseAdmin.from("festival_bookings").update({ status: "confirmed" }).eq("id", booking.id).eq("status", "pending");
    if (error) throw error;
    return { status: "confirmed" as const, orderId: booking.id };
  }
  if (booking.razorpay_order_id) {
    const confirmation = await confirmFestivalBooking(booking.id, userId);
    if (confirmation.status === "paid") return confirmation;
  } else {
    const order = orderSchema.parse(await razorpay("orders", { method: "POST", body: { amount: booking.total_paise, currency: "INR", receipt: booking.id, notes: { bookingId: booking.id, kind: booking.kind } } }));
    if (order.amount !== booking.total_paise || order.currency !== "INR") throw new Error("Razorpay returned an unexpected total");
    const { data, error } = await supabaseAdmin.from("festival_bookings").update({ razorpay_order_id: order.id }).eq("id", booking.id).is("razorpay_order_id", null).select().maybeSingle();
    if (error) throw error;
    booking = data ?? await readBooking(booking.id, userId);
  }
  if (!booking.razorpay_order_id) throw new Error("Checkout is not ready. Try again.");
  return { status: "pending" as const, orderId: booking.id, rzpOrderId: booking.razorpay_order_id, amount: booking.total_paise, currency: booking.currency, keyId: razorpayEnv().keyId };
}

export async function confirmFestivalBookingByRazorpayId(id: string) {
  const { data, error } = await supabaseAdmin.from("festival_bookings").select("id").eq("razorpay_order_id", id).maybeSingle();
  if (error) throw error;
  return data ? confirmFestivalBooking(data.id) : null;
}