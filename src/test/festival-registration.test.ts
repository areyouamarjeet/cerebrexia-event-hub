import { describe, expect, it } from "vitest";
import { bookingFeePaise, hasPaidBR, validateAnswers, formsForEvent, validIdBytes } from "@/lib/festival-registration";

describe("reference registration prices", () => {
  it("waives a ₹50 quiz registration for paid BR holders", () => expect(bookingFeePaise("event", "pre-clinical-quiz", {}, true)).toBe(0));
  it("waives cultural registration for paid BR holders", () => expect(bookingFeePaise("event", "venust-fashion-show", { "entry.9479160": "Group" }, true)).toBe(0));
  it("waives art registration for paid BR holders", () => expect(bookingFeePaise("event", "doodle-dreams", {}, true)).toBe(0));
  it("still charges ₹200 for BLS with a paid BR", () => expect(bookingFeePaise("event", "trauma-code-bls-acls-workshop", {}, true)).toBe(20000));
  it("still charges ₹200 for Suture with a paid BR", () => expect(bookingFeePaise("event", "suture-workshop", {}, true)).toBe(20000));
  it("still charges ₹3750 for football with a paid BR", () => expect(bookingFeePaise("event", "football", {}, true)).toBe(375000));
  it("does not give unpaid BR holders an exemption", () => expect(hasPaidBR([{ status: "pending" }], { payment_status: "pending" })).toBe(false));
  it("recognizes a paid BR order", () => expect(hasPaidBR([{ status: "paid" }], { payment_status: "pending" })).toBe(true));
  it("recognizes previously paid BR credentials", () => expect(hasPaidBR([], { payment_status: "paid" })).toBe(true));
  it("registers Mix Cricket for free", () => expect(bookingFeePaise("event", "mix-cricket", {})).toBe(0));
  it("registers Kho Kho for free", () => expect(bookingFeePaise("event", "kho-kho", {})).toBe(0));
  it("charges ₹200 for the screenshot's Suture Workshop", () => expect(bookingFeePaise("event", "suture-workshop", {})).toBe(20000));
  it("charges ₹150 for each selected accommodation day", () => expect(bookingFeePaise("accommodation", "campus-stay", { dates: ["2027-12-17", "2027-12-20"] })).toBe(30000));
  it("rejects duplicate stay dates", () => expect(() => bookingFeePaise("accommodation", "campus-stay", { dates: ["2027-12-17", "2027-12-17"] })).toThrow());
  it("rejects stay dates outside 17–20 December 2027", () => expect(() => bookingFeePaise("accommodation", "campus-stay", { dates: ["2027-12-21"] })).toThrow());
  it("charges ₹50 per carrom player", () => expect(bookingFeePaise("event", "carrom", { "entry.530135131": "2" })).toBe(10000));
  it("charges ₹200 plus ₹100 for each additional badminton game", () => expect(bookingFeePaise("event", "badminton", { "entry.1068738667": ["Single", "Double", "Mix double"] })).toBe(40000));
  it("charges ₹100 for each athletics selection", () => expect(bookingFeePaise("event", "athletics", { "entry.809031194": ["SHOT PUT", "LONG JUMP"] })).toBe(20000));
  it("charges ₹70 for three photographs", () => expect(bookingFeePaise("event", "nazariya-photography", { "pricing-count": "3" })).toBe(7000));
  it("charges ₹200 for group fashion show entry", () => expect(bookingFeePaise("event", "venust-fashion-show", { "entry.9479160": "Group" })).toBe(20000));
  it("requires the ID proof shown in the reference form", () => {
    const variant = formsForEvent("Suture Workshop")[0];
    if (!variant) throw new Error("Suture form missing");
    const answers: Record<string, string> = {};
    for (const field of variant.form.fields) { if (field.type === "file_upload") continue; answers[field.entry_id] = field.options?.[0] ?? (/contact/i.test(field.label) ? "9876543210" : "Test Participant"); }
    expect(() => validateAnswers("event", variant.slug, answers)).toThrow(/College ID/i);
  });
  it("rejects disguised files instead of trusting the extension", () => expect(validIdBytes(new TextEncoder().encode("<script>"))).toBe(false));
});