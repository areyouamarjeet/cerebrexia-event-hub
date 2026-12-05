export const BASIC_REGISTRATION_FEE = 2000;
export const GROUP_OFFER_SIZE = 9;
export const MAX_GROUP_PAID_QUANTITY = 100;

export type RegistrationQuote = {
  paidQuantity: number;
  freeQuantity: number;
  totalQuantity: number;
  subtotal: number;
  groupDiscount: number;
};

/** Every block of nine paid passes earns one additional pass at no charge. */
export function quoteRegistration(quantity: number, unitFee = BASIC_REGISTRATION_FEE): RegistrationQuote {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_GROUP_PAID_QUANTITY) {
    throw new RangeError(`Paid quantity must be a whole number from 1 to ${MAX_GROUP_PAID_QUANTITY}`);
  }
  const freeQuantity = Math.floor(quantity / GROUP_OFFER_SIZE);
  const subtotal = (quantity + freeQuantity) * unitFee;
  const groupDiscount = freeQuantity * unitFee;
  return { paidQuantity: quantity, freeQuantity, totalQuantity: quantity + freeQuantity, subtotal, groupDiscount };
}

export const REGISTRATION_PROMO_CODES = { TEST99: 99 } as const;

export function promoPercent(input: string) {
  const code = input.trim().toUpperCase();
  return REGISTRATION_PROMO_CODES[code as keyof typeof REGISTRATION_PROMO_CODES] ?? null;
}

export function quoteWithPromo(quote: RegistrationQuote, promoCode?: string) {
  const afterGroupOffer = quote.subtotal - quote.groupDiscount;
  const percent = promoCode ? promoPercent(promoCode) : null;
  if (promoCode && percent === null) throw new Error("Invalid promo code");
  const promoDiscount = percent === null ? 0 : Math.round(afterGroupOffer * percent / 100);
  return { promoCode: percent === null ? null : promoCode?.trim().toUpperCase() ?? null, promoPercent: percent, promoDiscount, total: afterGroupOffer - promoDiscount };
}

export function registrationStatus(brCode: string | null, paymentStatus?: string) {
  if (paymentStatus === "paid") return "Paid & active";
  return brCode ? "Payment pending" : "Not registered";
}
