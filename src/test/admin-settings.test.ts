import { describe, expect, it, vi } from "vitest";
import { defaultFestivalConfig, discountRupees, promoSchema, configSchema } from "@/lib/festival-config";
import { bookingFeePaise, validateAnswers, formsForEvent } from "@/lib/festival-registration";
import { quoteRegistration } from "@/components/account/registration";
const session = vi.hoisted(() => ({ data: {} as { unlocked?: boolean } }));
vi.mock("@tanstack/react-start/server", () => ({ useSession: async () => session, setResponseHeader: vi.fn(), getRequest: () => new Request("https://example.com") }));
import { requireAdmin, passwordMatches } from "@/lib/admin.server";
describe("private admin authorization", () => {
  it("rejects access without a server-verified session", async () => { process.env['ADMIN_SESSION_SECRET'] = "test-session-key-long-enough-for-encryption"; session.data = {}; await expect(requireAdmin()).rejects.toThrow("Admin password required"); });
  it("accepts an unlocked server session", async () => { session.data = { unlocked: true }; expect(await requireAdmin()).toBe(session); });
  it("rejects an incorrect password of either the same or different length", () => { expect(passwordMatches("wrong", "valid")).toBe(false); expect(passwordMatches("short", "longer-password")).toBe(false); expect(passwordMatches("test-password", "test-password")).toBe(true); });
});
describe("admin-managed registration settings", () => {
  it("supports direct rupee discounts after the group offer", () => { const q = quoteRegistration(9); const promo = promoSchema.parse({ code: "DIRECT500", discount_type: "amount", amount_off: 500, percent_off: 0, active: true }); expect(discountRupees(q.subtotal - q.groupDiscount, promo)).toBe(500); });
  it("supports TEST99 as a live 99% discount", () => { const promo = promoSchema.parse({ code: "TEST99", discount_type: "percentage", amount_off: 0, percent_off: 99, active: true }); expect(discountRupees(2000, promo)).toBe(1980); });
  it("does not apply inactive codes", () => { expect(discountRupees(2000, { code: "OFF", discount_type: "amount", amount_off: 500, percent_off: 0, active: false })).toBe(0); });
  it("keeps a positive Razorpay total when a discount exceeds the order", () => { expect(discountRupees(2000, { code: "LARGE", discount_type: "amount", amount_off: 5000, percent_off: 0, active: true })).toBe(1999); });
  it("uses the saved BR fee for repeating 9+1 orders", () => { const q = quoteRegistration(18, 2500); expect(q.subtotal - q.groupDiscount).toBe(45000); expect(q.freeQuantity).toBe(2); });
  it("uses the saved accommodation fee for each date", () => { const c = defaultFestivalConfig(); c.stayFee = 175; expect(bookingFeePaise("accommodation", "campus-stay", { dates: ["2027-12-17", "2027-12-18"] }, false, c)).toBe(35000); });
  it("uses the saved event fee but preserves paid BR exemptions", () => { const c = defaultFestivalConfig(); const v = c.events.flatMap(e => e.variants).find(v => v.slug === "pre-clinical-quiz"); if (!v) throw new Error("Missing quiz"); v.form.fee = 75; expect(bookingFeePaise("event", v.slug, {}, false, c)).toBe(7500); expect(bookingFeePaise("event", v.slug, {}, true, c)).toBe(0); });
  it("keeps workshop fees payable for paid BR holders", () => { const c = defaultFestivalConfig(); const v = c.events.flatMap(e => e.variants).find(v => v.slug === "suture-workshop"); if (!v) throw new Error("Missing workshop"); v.form.fee = 250; expect(bookingFeePaise("event", v.slug, {}, true, c)).toBe(25000); });
  it("does not allow registration for a hidden event", () => { const c = defaultFestivalConfig(); const e = c.events.find(e => e.variants.some(v => v.slug === "mix-cricket")); if (!e) throw new Error("Missing event"); e.active = false; expect(formsForEvent(e.title, c)).toEqual([]); expect(() => validateAnswers("event", "mix-cricket", {}, c)).toThrow("not open"); });
  it("rejects invalid percentages and negative fees", () => { expect(promoSchema.safeParse({ code: "BAD", discount_type: "percentage", amount_off: 0, percent_off: 101, active: true }).success).toBe(false); const c = defaultFestivalConfig(); c.brFee = -1; expect(configSchema.safeParse(c).success).toBe(false); });
});
