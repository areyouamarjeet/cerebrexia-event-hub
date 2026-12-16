import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { quoteRegistration } from "@/components/account/registration";
import { readFestivalConfig } from "./festival-config.server";
import { discountRupees, type ManagedPromo } from "./festival-config";
import { recordCodeUse, resolvePromo } from "./promo.server";

type Order = Database["public"]["Tables"]["basic_registration_orders"]["Row"];
type CheckoutResult =
  | { status: "pending"; orderId: string; rzpOrderId: string; amount: number; currency: string; keyId: string }
  | { status: "paid"; orderId: string };

const GATEWAY_URL = "https://connector-gateway.lovable.dev/razorpay";
const razorpayOrderSchema = z.object({
  id: z.string(),
  status: z.string(),
  amount: z.number(),
  amount_paid: z.number(),
  currency: z.string(),
});
const paymentSchema = z.object({ id: z.string(), status: z.string(), amount: z.number() });
const paymentListSchema = z.object({ items: z.array(paymentSchema) });

export function razorpayEnv() {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["RAZORPAY_CONNECTION_KEY"];
  const keyId = process.env["RAZORPAY_CONNECTION_KEY_ID"];
  if (!lovableKey || !connectionKey || !keyId) throw new Error("Razorpay is not connected");
  return { lovableKey, connectionKey, keyId };
}

export async function razorpay(path: string, init: { method?: string; body?: unknown } = {}): Promise<unknown> {
  const { lovableKey, connectionKey } = razorpayEnv();
  const response = await fetch(`${GATEWAY_URL}/${path}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": connectionKey,
      "Content-Type": "application/json",
    },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Razorpay ${path} failed [${response.status}]: ${body}`);
    throw new Error(`Razorpay request failed [${response.status}]: ${body}`);
  }
  return response.json();
}

function pendingCheckout(order: Order, rzpOrderId: string, amount: number, currency: string): CheckoutResult {
  return {
    status: "pending",
    orderId: order.id,
    rzpOrderId,
    amount,
    currency,
    keyId: razorpayEnv().keyId,
  };
}

async function fulfilPaidOrder(order: Order) {
  const { error: passError } = await supabaseAdmin
    .from("basic_registration_passes")
    .update({ status: "active" })
    .eq("order_id", order.id);
  if (passError) throw passError;

  const { data: firstPass, error: firstPassError } = await supabaseAdmin
    .from("basic_registration_passes")
    .select("br_code")
    .eq("order_id", order.id)
    .eq("position", 1)
    .single();
  if (firstPassError) throw firstPassError;

  const { error: credentialError } = await supabaseAdmin
    .from("registration_credentials")
    .update({
      payment_status: "paid",
      paid_at: order.paid_at ?? new Date().toISOString(),
      razorpay_payment_id: order.razorpay_payment_id,
    })
    .eq("user_id", order.buyer_id)
    .eq("br_code", firstPass.br_code);
  if (credentialError) throw credentialError;
}

async function markPaid(order: Order, paymentId: string | null): Promise<CheckoutResult> {
  const paidAt = new Date().toISOString();
  const { data: updated, error } = await supabaseAdmin
    .from("basic_registration_orders")
    .update({
      status: "paid",
      paid_at: paidAt,
      razorpay_payment_id: paymentId,
      updated_at: paidAt,
    })
    .eq("id", order.id)
    .eq("status", "pending")
    .select()
    .maybeSingle();
  if (error) throw error;

  const paidOrder = updated ?? order;
  if (paidOrder.status !== "paid") {
    const { data: current, error: currentError } = await supabaseAdmin
      .from("basic_registration_orders")
      .select("*")
      .eq("id", order.id)
      .single();
    if (currentError) throw currentError;
    if (current.status !== "paid") {
      if (!order.razorpay_order_id) throw new Error("Razorpay order is not attached");
      return pendingCheckout(order, order.razorpay_order_id, order.total_paise, order.currency);
    }
    await fulfilPaidOrder(current);
    return { status: "paid", orderId: order.id };
  }

  await fulfilPaidOrder(paidOrder);
  return { status: "paid", orderId: order.id };
}

export async function confirmBasicRegistrationOrder(orderId: string, userId?: string): Promise<CheckoutResult> {
  const { data: order, error } = await supabaseAdmin
    .from("basic_registration_orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();
  if (error) throw error;
  if (!order || (userId && order.buyer_id !== userId)) throw new Error("Order not found");
  if (order.status === "paid") {
    await fulfilPaidOrder(order);
    return { status: "paid", orderId: order.id };
  }
  if (!order.razorpay_order_id) throw new Error("Razorpay order is not attached");

  const rzpOrder = razorpayOrderSchema.parse(await razorpay(`orders/${order.razorpay_order_id}`));
  if (rzpOrder.status === "paid" && rzpOrder.amount_paid === order.total_paise) {
    return markPaid(order, null);
  }

  if (rzpOrder.status === "attempted") {
    const payments = paymentListSchema.parse(await razorpay(`orders/${order.razorpay_order_id}/payments`));
    const authorized = payments.items.find((payment) => payment.status === "authorized" && payment.amount === order.total_paise);
    if (authorized) {
      const captured = paymentSchema.parse(await razorpay(`payments/${authorized.id}/capture`, {
        method: "POST",
        body: { amount: order.total_paise, currency: order.currency },
      }));
      if (captured.status === "captured" && captured.amount === order.total_paise) {
        return markPaid(order, captured.id);
      }
    }
  }

  return pendingCheckout(order, order.razorpay_order_id, order.total_paise, order.currency);
}

async function attachRazorpayOrder(order: Order): Promise<CheckoutResult> {
  if (order.status === "paid") return { status: "paid", orderId: order.id };
  if (order.razorpay_order_id) {
    return confirmBasicRegistrationOrder(order.id, order.buyer_id);
  }

  const created = razorpayOrderSchema.parse(await razorpay("orders", {
    method: "POST",
    body: {
      amount: order.total_paise,
      currency: order.currency,
      receipt: order.id,
      notes: { orderId: order.id },
    },
  }));
  const { data: attached, error } = await supabaseAdmin
    .from("basic_registration_orders")
    .update({ razorpay_order_id: created.id, updated_at: new Date().toISOString() })
    .eq("id", order.id)
    .eq("status", "pending")
    .is("razorpay_order_id", null)
    .select()
    .single();
  if (error) throw error;
  return pendingCheckout(attached, created.id, created.amount, created.currency);
}

export async function startBasicRegistrationCheckout(input: {
  orderId: string;
    paidQuantity: number;
  promoCode: string | null;
  userId: string;
}): Promise<CheckoutResult> {
  const promoCode = input.promoCode?.trim().toUpperCase() || null;
  const config = await readFestivalConfig();
  const quote = quoteRegistration(input.paidQuantity, config.brFee);

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("full_name, college, location, mobile")
    .eq("id", input.userId)
    .maybeSingle();
  if (profileError) throw profileError;
  const validMobile = profile?.mobile ? /^(\+91[\s-]?)?[6-9]\d{9}$/.test(profile.mobile) : false;
  if (!profile || !profile.full_name?.trim() || !profile.college?.trim() || !profile.location?.trim() || !validMobile) {
    throw new Error("Complete your profile before checkout");
  }

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("basic_registration_orders")
    .select("*")
    .eq("id", input.orderId)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing) {
    if (existing.buyer_id !== input.userId) throw new Error("Order not found");
    if (existing.paid_quantity !== input.paidQuantity || (existing.promo_code ?? null) !== promoCode) {
      throw new Error("Order details changed; start a new checkout");
    }
    return attachRazorpayOrder(existing);
  }

  let percentOff = 0;
  let selectedPromo: ManagedPromo | null = null;
  let creatorCode = false;
  if (promoCode) {
    const resolved = await resolvePromo(promoCode, input.userId, "br", input.orderId);
    if (!resolved) throw new Error("Invalid or inactive promo code");
    selectedPromo = resolved.promo;
    creatorCode = resolved.ambassador;
    percentOff = selectedPromo.discount_type === "percentage" ? selectedPromo.percent_off : 0;
  }

  const afterGroupOffer = quote.subtotal - quote.groupDiscount;
  const promoDiscount = discountRupees(afterGroupOffer, selectedPromo);
  const total = afterGroupOffer - promoDiscount;
  const { data: order, error: orderError } = await supabaseAdmin
    .from("basic_registration_orders")
    .insert({
      id: input.orderId,
      buyer_id: input.userId,
      paid_quantity: quote.paidQuantity,
      free_quantity: quote.freeQuantity,
      unit_amount_paise: Math.round(config.brFee * 100),
      subtotal_paise: Math.round(quote.subtotal * 100),
      group_discount_paise: Math.round(quote.groupDiscount * 100),
      promo_code: promoCode,
      promo_percent_off: percentOff,
      promo_discount_paise: Math.round(promoDiscount * 100),
      total_paise: Math.round(total * 100),
    })
    .select()
    .single();
  if (orderError) throw orderError;

  try {
    const { data: credentials, error: credentialsError } = await supabaseAdmin
      .from("registration_credentials")
      .select("br_code, payment_status")
      .eq("user_id", input.userId)
      .maybeSingle();
    if (credentialsError) throw credentialsError;

    let reusableCode = credentials?.br_code && credentials.payment_status !== "paid" ? credentials.br_code : null;
    if (reusableCode) {
      const { data: assignedPass, error: assignedPassError } = await supabaseAdmin
        .from("basic_registration_passes")
        .select("id")
        .eq("br_code", reusableCode)
        .maybeSingle();
      if (assignedPassError) throw assignedPassError;
      if (assignedPass) reusableCode = null;
    }
    const requiredCodes = quote.totalQuantity - (reusableCode ? 1 : 0);
    const { data: generatedCodes, error: codeError } = await supabaseAdmin.rpc("issue_registration_br_codes", { p_count: requiredCodes });
    if (codeError) throw codeError;
    const codes = [...(reusableCode ? [reusableCode] : []), ...(generatedCodes ?? [])];
    if (codes.length !== quote.totalQuantity) throw new Error("Could not issue every BR code");

    const { error: passesError } = await supabaseAdmin
      .from("basic_registration_passes")
      .insert(codes.map((brCode, index) => ({
        order_id: order.id,
        buyer_id: input.userId,
        position: index + 1,
        br_code: brCode,
      })));
    if (passesError) throw passesError;
    if (creatorCode && promoCode) await recordCodeUse(promoCode, input.userId, "br", order.id, Math.round(promoDiscount * 100));

    if (!credentials?.br_code) {
      const firstCode = codes[0];
      if (!firstCode) throw new Error("Could not issue a BR code");
      const { error: credentialUpdateError } = await supabaseAdmin
        .from("registration_credentials")
        .update({ br_code: firstCode, br_requested_at: new Date().toISOString(), payment_status: "pending" })
        .eq("user_id", input.userId)
        .is("br_code", null);
      if (credentialUpdateError) throw credentialUpdateError;
    }
  } catch (error) {
    await supabaseAdmin.from("basic_registration_passes").delete().eq("order_id", order.id);
    await supabaseAdmin.from("basic_registration_orders").delete().eq("id", order.id);
    throw error;
  }

  return attachRazorpayOrder(order);
}

export async function confirmBasicRegistrationOrderByRazorpayId(razorpayOrderId: string) {
  const { data: order, error } = await supabaseAdmin
    .from("basic_registration_orders")
    .select("id")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();
  if (error) throw error;
  if (!order) return null;
  return confirmBasicRegistrationOrder(order.id);
}
