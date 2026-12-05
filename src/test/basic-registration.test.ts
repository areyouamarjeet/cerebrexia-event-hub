import { describe, expect, it } from "vitest";
import { BASIC_REGISTRATION_FEE, quoteRegistration, quoteWithPromo, registrationStatus } from "@/components/account/registration";
describe("Basic Registration", () => {
  it("keeps the reference single pass fee at 2000 rupees", () => expect(BASIC_REGISTRATION_FEE).toBe(2000));
  it("does not activate entry when a BR ID is issued", () => expect(registrationStatus("BR-26-000001")).toBe("Payment pending"));
  it("does not report registration before an ID exists", () => expect(registrationStatus(null)).toBe("Not registered"));
  it("activates entry only when verified payment status is paid", () => expect(registrationStatus("BR-26-000001", "paid")).toBe("Paid & active"));
  it("gives one free BR when buying 9 paid BRs", () => {
    expect(quoteRegistration(9)).toMatchObject({ paidQuantity: 9, freeQuantity: 1, totalQuantity: 10, groupDiscount: 2000 });
  });
  it("repeats the offer at 18 paid BRs", () => {
    expect(quoteRegistration(18)).toMatchObject({ paidQuantity: 18, freeQuantity: 2, totalQuantity: 20, groupDiscount: 4000 });
  });
  it("charges 18000 rupees for 9 paid BRs after the free BR", () => expect(quoteRegistration(9).subtotal - quoteRegistration(9).groupDiscount).toBe(18000));
  it("does not award a free BR below the 9-paid threshold", () => expect(quoteRegistration(8).freeQuantity).toBe(0));
  it("rejects fractional and invalid quantities", () => {
    expect(() => quoteRegistration(1.5)).toThrow();
    expect(() => quoteRegistration(0)).toThrow();
  });
  it("applies TEST99 for 99 percent off after the group offer", () => {
    expect(quoteWithPromo(quoteRegistration(9), "test99")).toMatchObject({ promoCode: "TEST99", promoPercent: 99, promoDiscount: 17820, total: 180 });
    expect(quoteWithPromo(quoteRegistration(1), "TEST99")).toMatchObject({ promoDiscount: 1980, total: 20 });
  });
  it("rejects an unknown promo code", () => expect(() => quoteWithPromo(quoteRegistration(1), "NOTREAL")).toThrow("Invalid promo code"));
});
