import { describe, expect, it } from "vitest";
import { detailsSchema } from "@/components/site/RegisterPanel";

const ok = { full_name: "Asha Kumari", college: "IGIMS Patna", location: "Patna, Bihar", mobile: "9876543210" };
describe("registration details", () => {
  it("accepts complete details", () => expect(detailsSchema.safeParse(ok).success).toBe(true));
  it("requires college, location and mobile", () => {
    for (const k of ["college", "location", "mobile"] as const) expect(detailsSchema.safeParse({ ...ok, [k]: "" }).success).toBe(false);
  });
  it("rejects an invalid mobile number", () => expect(detailsSchema.safeParse({ ...ok, mobile: "12345" }).success).toBe(false));
  it("accepts +91 prefix", () => expect(detailsSchema.safeParse({ ...ok, mobile: "+91 9876543210" }).success).toBe(true));
});
