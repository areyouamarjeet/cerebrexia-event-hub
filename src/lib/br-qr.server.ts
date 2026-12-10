import { createHmac, timingSafeEqual } from "node:crypto";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function signingKey(secret: string) {
  return createHmac("sha256", secret).update("br-pass-qr-v1").digest();
}
export function signBRPass(passId: string, secret: string): string {
  if (!uuid.test(passId)) throw new Error("Invalid pass ID");
  const id = passId.toLowerCase();
  return `${id}.${createHmac("sha256", signingKey(secret)).update(id).digest("hex")}`;
}
export function verifyBRPass(token: string, secret: string): string | null {
  const [id, signature, extra] = token.split(".");
  if (!id || !uuid.test(id) || !signature || !/^[0-9a-f]{64}$/.test(signature) || extra !== undefined) return null;
  const expected = signBRPass(id, secret).split(".")[1];
  if (!expected || !timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"))) return null;
  return id.toLowerCase();
}
export function isActiveBRPass(passStatus: string, orderStatus: string) {
  return passStatus === "active" && orderStatus === "paid";
}
