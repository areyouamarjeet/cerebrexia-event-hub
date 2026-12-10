import { beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ admin: false, passStatus: "active", orderStatus: "paid", checked: new Map<string, string>(), from: vi.fn(), owner: "buyer", requested: [] as string[] }));
vi.mock("@tanstack/react-start", () => ({ createServerFn: () => { const builder = { middleware: () => builder, inputValidator: () => builder, handler: (handler: unknown) => handler }; return builder; } }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@/lib/admin.server", () => ({ requireAdmin: async () => { if (!state.admin) throw new Error("Admin password required"); } }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (table: string) => {
  state.from(table);
  let night = "";
  let insert = false;
  const chain = {
    select: () => chain,
    eq: (column: string, value: string) => { if (column === "night") night = value; return chain; },
    insert: (value: { night: string }) => { night = value.night; insert = true; return chain; },
    maybeSingle: async () => ({ error: null, data: table === "profiles" ? { full_name: "Test Buyer" } : { id: "11111111-2222-4333-8444-555555555555", br_code: "BR-TEST", buyer_id: "buyer", status: state.passStatus, basic_registration_orders: { status: state.orderStatus } } }),
    single: async () => { if (insert && state.checked.has(night)) return { data: null, error: { code: "23505" } }; if (insert) state.checked.set(night, "2026-12-10T20:00:00Z"); return { data: { scanned_at: state.checked.get(night) }, error: null }; },
  }; return chain;
} } }));
import { checkBRGate, getBRPassTokens } from "@/lib/br-qr.functions";
import { signBRPass } from "@/lib/br-qr.server";
// The mocked builder exposes handlers directly, without RPC transport.
const gate = checkBRGate as unknown as (input: { data: { night: string; token?: string; brCode?: string } }) => Promise<{ result: string; scannedAt: string | null }>;
const tokens = getBRPassTokens as unknown as (input: { data: { passIds: string[] }; context: { userId: string; supabase: unknown } }) => Promise<{ token: string }[]>;
beforeEach(() => { state.admin = true; state.passStatus = "active"; state.orderStatus = "paid"; state.checked.clear(); state.from.mockClear(); process.env['ADMIN_SESSION_SECRET'] = "test-br-session-secret"; });
describe("gate access and nightly check-ins", () => {
  it("requires the existing admin session before any private read", async () => { state.admin = false; await expect(gate({ data: { night: "opening", brCode: "BR-TEST" } })).rejects.toThrow("Admin password required"); expect(state.from).not.toHaveBeenCalled(); });
  it("rejects forged QR tokens before reading holder data", async () => { expect((await gate({ data: { night: "opening", token: "forged" } })).result).toBe("INVALID"); expect(state.from).not.toHaveBeenCalled(); });
  it("does not check in an unpaid pass", async () => { state.orderStatus = "pending"; expect((await gate({ data: { night: "opening", brCode: "BR-TEST" } })).result).toBe("NOT PAID"); expect(state.checked.size).toBe(0); });
  it("allows only one entry per night, preserving the earlier time", async () => {
    const token = signBRPass("11111111-2222-4333-8444-555555555555", "test-br-session-secret");
    const results = [await gate({ data: { night: "opening", token } }), await gate({ data: { night: "opening", token } })];
    expect(results.map(r => r.result).sort()).toEqual(["ALREADY CHECKED IN", "VALID"]);
    expect(results.find(r => r.result === "ALREADY CHECKED IN")?.scannedAt).toBe("2026-12-10T20:00:00Z");
    expect((await gate({ data: { night: "star", token } })).result).toBe("VALID");
    expect((await gate({ data: { night: "pro", token } })).result).toBe("VALID");
  });
  it("scopes QR issuance to the buyer and excludes unpaid passes", async () => {
    let owner = "";
    const client = { from: () => { const chain = { select: () => chain, eq: (_: string, value: string) => { owner = value; return chain; }, in: () => chain, limit: async () => ({ error: null, data: owner === "buyer" ? [{ id: "11111111-2222-4333-8444-555555555555", status: "active", basic_registration_orders: { status: state.orderStatus } }] : [] }) }; return chain; } };
    const data = { passIds: ["11111111-2222-4333-8444-555555555555"] };
    expect(await tokens({ data, context: { userId: "other", supabase: client } })).toEqual([]);
    expect(await tokens({ data, context: { userId: "buyer", supabase: client } })).toHaveLength(1);
    state.orderStatus = "pending";
    expect(await tokens({ data, context: { userId: "buyer", supabase: client } })).toEqual([]);
  });
});
