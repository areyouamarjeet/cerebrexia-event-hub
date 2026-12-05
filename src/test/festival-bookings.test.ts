import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), razorpay: vi.fn(), update: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: mocks.from } }));
vi.mock("@/lib/razorpay.server", () => ({ razorpay: mocks.razorpay, razorpayEnv: () => ({ keyId: "public-test-key" }) }));
vi.mock("@/lib/festival-config.server", async () => { const { defaultFestivalConfig } = await import("@/lib/festival-config"); return { readFestivalConfig: async () => defaultFestivalConfig() }; });
import { confirmFestivalBooking, startFestivalBooking } from "@/lib/festival-bookings.server";
import { eventForms } from "@/lib/festival-registration";

const booking = { id: "ca949fb1-a886-47a1-9b11-e66d6f053f35", buyer_id: "owner", kind: "event", item_slug: "suture-workshop", total_paise: 20000, currency: "INR", status: "pending", razorpay_order_id: "order_reference" };
beforeEach(() => {
  vi.clearAllMocks();
  mocks.from.mockImplementation(() => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: booking, error: null }) }) }), update: mocks.update }));
});
describe("verified booking payments", () => {
  it("confirms an included event at zero cost using stored paid BR eligibility, without Razorpay", async () => {
    const form = eventForms["pre-clinical-quiz"];
    if (!form) throw new Error("Quiz form missing");
    const answers: Record<string, string | string[]> = {};
    for (const field of form.fields) answers[field.entry_id] = field.type === "file_upload" ? "owner/proof.pdf" : field.type === "checkbox" ? [field.options?.[0] ?? ""] : field.options?.[0] ?? (/contact/i.test(field.label) ? "9876543210" : "Test Participant");
    const insert = vi.fn().mockImplementation((data: Record<string, unknown>) => ({ select: () => ({ single: async () => ({ data: { ...data, status: "pending", razorpay_order_id: null }, error: null }) }) }));
    mocks.update.mockReturnValue({ eq: () => ({ eq: async () => ({ error: null }) }) });
    mocks.from.mockImplementation((table: string) => {
      if (table === "basic_registration_orders") return { select: () => ({ eq: () => ({ eq: () => ({ limit: async () => ({ data: [{ status: "paid" }], error: null }) }) }) }) };
      if (table === "registration_credentials") return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { payment_status: "pending" }, error: null }) }) }) };
      if (table === "profiles") return { select: () => ({ eq: () => ({ single: async () => ({ data: { full_name: "Test Participant", college: "IGIMS", location: "Patna", mobile: "9876543210" }, error: null }) }) }) };
      return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }), insert, update: mocks.update };
    });
    const storage = await import("@/integrations/supabase/client.server");
    Object.assign(storage.supabaseAdmin, { storage: { from: () => ({ download: async () => ({ data: { size: 9, arrayBuffer: async () => new TextEncoder().encode("%PDF-test").buffer }, error: null }) }) } });
    expect(await startFestivalBooking({ orderId: booking.id, kind: "event", slug: "pre-clinical-quiz", answers }, "owner")).toEqual({ status: "confirmed", orderId: booking.id });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ buyer_id: "owner", total_paise: 0 }));
    expect(mocks.update).toHaveBeenCalledWith({ status: "confirmed" });
    expect(mocks.razorpay).not.toHaveBeenCalled();
  });
  it("rejects another person's booking", async () => {
    await expect(confirmFestivalBooking(booking.id, "other-user")).rejects.toThrow("Booking not found");
    expect(mocks.razorpay).not.toHaveBeenCalled();
  });
  it("does not confirm an unpaid Razorpay order", async () => {
    mocks.razorpay.mockResolvedValue({ id: "order_reference", amount: 20000, amount_paid: 0, currency: "INR", status: "created" });
    expect(await confirmFestivalBooking(booking.id, "owner")).toEqual({ status: "pending", orderId: booking.id });
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("does not accept a paid order with the wrong amount", async () => {
    mocks.razorpay.mockResolvedValue({ id: "order_reference", amount: 100, amount_paid: 100, currency: "INR", status: "paid" });
    await expect(confirmFestivalBooking(booking.id, "owner")).rejects.toThrow("Payment amount does not match");
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("requires a paid active BR before accommodation checkout", async () => {
    mocks.from.mockImplementation((table: string) => table === "profiles"
      ? { select: () => ({ eq: () => ({ single: async () => ({ data: { full_name: "Test Participant", college: "IGIMS", location: "Patna", mobile: "9876543210" }, error: null }) }) }) }
      : { select: () => ({ eq: () => ({ eq: () => ({ limit: async () => ({ data: [], error: null }) }) }) }) });
    await expect(startFestivalBooking({ orderId: booking.id, kind: "accommodation", slug: "campus-stay", answers: { lodging: "BOYS", dates: ["2027-12-17"], rules: "accepted" } }, "owner")).rejects.toThrow("An active paid Basic Registration is required");
    expect(mocks.razorpay).not.toHaveBeenCalled();
  });
});