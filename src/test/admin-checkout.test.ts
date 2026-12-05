import { beforeEach, describe, expect, it, vi } from "vitest";
const m = vi.hoisted(() => ({ from: vi.fn(), insert: vi.fn(), config: { brFee: 2100 }, promo: { code: "DIRECT", active: true, discount_type: "amount", percent_off: 0, amount_off: 100 } }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: m.from } }));
vi.mock("@/lib/festival-config.server", () => ({ readFestivalConfig: async () => m.config }));
import { startBasicRegistrationCheckout } from "@/lib/razorpay.server";
beforeEach(() => {
  vi.clearAllMocks();
  m.insert.mockReturnValue({ select: () => ({ single: async () => ({ data: null, error: new Error("stop-after-price-persist") }) }) });
  m.from.mockImplementation((table: string) => {
    if (table === "profiles") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { full_name: "Participant", college: "IGIMS", location: "Patna", mobile: "9876543210" }, error: null }) }) }) };
    if (table === "registration_promo_codes") return { select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: m.promo.active ? m.promo : null, error: null }) }) }) }) };
    return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }), insert: m.insert };
  });
});
describe("checkout reads saved admin settings", () => {
  it("persists the saved BR price and direct discount, never browser totals", async () => {
    m.promo.active = true;
    await expect(startBasicRegistrationCheckout({ orderId: "order", paidQuantity: 9, promoCode: "DIRECT", userId: "owner" })).rejects.toThrow("stop-after-price-persist");
    expect(m.insert).toHaveBeenCalledWith(expect.objectContaining({ unit_amount_paise: 210000, paid_quantity: 9, free_quantity: 1, promo_discount_paise: 10000, total_paise: 1880000 }));
  });
  it("rejects inactive admin promos before creating an order", async () => {
    m.promo.active = false;
    await expect(startBasicRegistrationCheckout({ orderId: "order", paidQuantity: 1, promoCode: "DIRECT", userId: "owner" })).rejects.toThrow("Invalid or inactive promo code");
    expect(m.insert).not.toHaveBeenCalled();
  });
});
