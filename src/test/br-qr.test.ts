import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import { isActiveBRPass, signBRPass, verifyBRPass } from "@/lib/br-qr.server";
const secret = "test-only-br-qr-signing-secret";
const id = "11111111-2222-4333-8444-555555555555";
describe("BR QR credentials", () => {
  it("signs pass IDs with SHA256 HMAC using the fixed derived key label", () => {
    const key = createHmac("sha256", secret).update("br-pass-qr-v1").digest();
    const signature = createHmac("sha256", key).update(id).digest("hex");
    expect(signBRPass(id, secret)).toBe(`${id}.${signature}`);
    expect(verifyBRPass(`${id}.${signature}`, secret)).toBe(id);
  });
  it("rejects a forged pass ID", () => { const token = signBRPass(id, secret).replace("11111111", "99999999"); expect(verifyBRPass(token, secret)).toBeNull(); });
  it("rejects altered signatures and wrong keys", () => { const token = signBRPass(id, secret); expect(verifyBRPass(`${id}.${"0".repeat(64)}`, secret)).toBeNull(); expect(verifyBRPass(token, "different-key")).toBeNull(); });
  it("rejects raw BR codes and malformed tokens", () => { for (const value of ["BR-27-123", id, `${id}.a`, `${signBRPass(id, secret)}.extra`]) expect(verifyBRPass(value, secret)).toBeNull(); });
  it("requires both an active pass and a paid order", () => { expect(isActiveBRPass("active", "paid")).toBe(true); expect(isActiveBRPass("pending", "paid")).toBe(false); expect(isActiveBRPass("active", "pending")).toBe(false); });
});
