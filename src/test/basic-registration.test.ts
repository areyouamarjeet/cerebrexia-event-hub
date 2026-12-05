import { describe, expect, it } from "vitest";
import { BASIC_REGISTRATION_FEE, registrationStatus } from "@/components/account/registration";
describe("Basic Registration", () => {
  it("keeps the reference single pass fee at 2000 rupees", () => expect(BASIC_REGISTRATION_FEE).toBe(2000));
  it("does not activate entry when a BR ID is issued", () => expect(registrationStatus("BR-26-000001")).toBe("Payment pending"));
  it("does not report registration before an ID exists", () => expect(registrationStatus(null)).toBe("Not registered"));
});
