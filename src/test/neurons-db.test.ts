// @vitest-environment node
// Runs the real Neurons migration in an in-memory Postgres, so these rules are tested as the database enforces them.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const dir = path.resolve(__dirname, "../../drizzle/migrations");
const migration = readdirSync(dir).filter(f => f.includes("neurons") && f.endsWith(".sql")).sort().map(f => readFileSync(path.join(dir, f), "utf8")).join("\n");
const existing = `
  CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
  CREATE SCHEMA auth; CREATE TABLE auth.users (id uuid PRIMARY KEY);
  CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  GRANT USAGE ON SCHEMA auth, public TO anon, authenticated, service_role;
  CREATE TABLE public.profiles (id uuid PRIMARY KEY, full_name text, email text, college text);
  CREATE TABLE public.registration_credentials (user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE, user_code text);
  CREATE TABLE public.registration_promo_codes (code text PRIMARY KEY, percent_off integer NOT NULL, active boolean NOT NULL DEFAULT true, discount_type text NOT NULL DEFAULT 'percentage', amount_off numeric NOT NULL DEFAULT 0);
  CREATE TABLE public.basic_registration_orders (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL, status text NOT NULL DEFAULT 'pending', paid_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT basic_registration_orders_status_check CHECK (status IN ('pending','paid')));
  CREATE TABLE public.festival_bookings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), buyer_id uuid NOT NULL, kind text NOT NULL, item_slug text NOT NULL, status text NOT NULL DEFAULT 'pending',
    CONSTRAINT festival_bookings_status_check CHECK (status IN ('pending','paid','confirmed')));
`;
const A = "aaaaaaaa-0000-4000-8000-000000000001"; const B = "bbbbbbbb-0000-4000-8000-000000000002"; const C = "cccccccc-0000-4000-8000-000000000003";
let db: PGlite;
async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = []) { return (await db.query<T>(sql, params)).rows[0] as T; }
const net = async (user: string) => Number((await one<{ n: string }>("SELECT coalesce(sum(points),0) AS n FROM neuron_ledger WHERE user_id = $1", [user])).n);
const award = async (user: string, points: number, reason: string, ref: string) => (await one<{ ok: boolean }>("SELECT award_neurons($1,$2,$3,$4) AS ok", [user, points, reason, ref])).ok;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(existing);
  await db.exec(migration);
  for (const [id, name] of [[A, "Asha"], [B, "Bilal"], [C, "Chitra"]]) {
    await db.query("INSERT INTO profiles (id, full_name, college) VALUES ($1,$2,'IGIMS Patna')", [id, name]);
    await db.query("INSERT INTO registration_credentials (user_id, user_code) VALUES ($1,$2)", [id, `CRX-${name}`]);
  }
}, 60000);

describe("Neurons database rules", () => {
  it("gives every account a unique referral code", async () => {
    const codes = (await db.query<{ referral_code: string }>("SELECT referral_code FROM registration_credentials")).rows.map(r => r.referral_code);
    expect(new Set(codes).size).toBe(3);
    for (const code of codes) expect(code).toMatch(/^N[0-9A-F]{7}$/);
  });

  it("never awards the same action twice", async () => {
    expect(await award(C, 30, "event_attendance", "chess")).toBe(true);
    expect(await award(C, 30, "event_attendance", "chess")).toBe(false);
    expect(await award(C, 15, "stall_visit", "stall-1")).toBe(true);
    expect(await award(C, 15, "stall_visit", "stall-1")).toBe(false);
    expect(await award(C, 30, "event_attendance", "carrom")).toBe(true);
    expect(await net(C)).toBe(75);
  });

  it("pays the referrer only when the friend's BR payment is confirmed, and reverses both on refund", async () => {
    const code = (await one<{ referral_code: string }>("SELECT referral_code FROM registration_credentials WHERE user_id = $1", [A])).referral_code;
    expect((await one<{ r: string }>("SELECT claim_neuron_referral($1,$2) AS r", [A, code])).r).toBe("self");
    expect((await one<{ r: string }>("SELECT claim_neuron_referral($1,$2) AS r", [B, code])).r).toBe("ok");
    expect(await net(A)).toBe(0); // signing up with the link earns nothing
    const order = (await one<{ id: string }>("INSERT INTO basic_registration_orders (buyer_id) VALUES ($1) RETURNING id", [B])).id;
    expect(await net(A)).toBe(0); // a pending order earns nothing
    await db.query("UPDATE basic_registration_orders SET status = 'paid' WHERE id = $1", [order]);
    expect(await net(B)).toBe(50);
    expect(await net(A)).toBe(50);
    const second = (await one<{ id: string }>("INSERT INTO basic_registration_orders (buyer_id, status) VALUES ($1,'paid') RETURNING id", [B])).id;
    expect(await net(B)).toBe(50); // a second BR order is not a second award
    expect(await net(A)).toBe(50);
    await db.query("UPDATE basic_registration_orders SET status = 'refunded' WHERE id = $1", [second]);
    expect(await net(B)).toBe(50); // still holds one paid BR
    await db.query("UPDATE basic_registration_orders SET status = 'refunded' WHERE id = $1", [order]);
    expect(await net(B)).toBe(0);
    expect(await net(A)).toBe(0);
    expect((await one<{ r: string }>("SELECT claim_neuron_referral($1,$2) AS r", [B, code])).r).toBe("already");
  });

  it("awards +20 once per event registration and reverses it when cancelled", async () => {
    const before = await net(A);
    const booking = (await one<{ id: string }>("INSERT INTO festival_bookings (buyer_id, kind, item_slug) VALUES ($1,'event','chess') RETURNING id", [A])).id;
    expect(await net(A)).toBe(before);
    await db.query("UPDATE festival_bookings SET status = 'confirmed' WHERE id = $1", [booking]);
    await db.query("INSERT INTO festival_bookings (buyer_id, kind, item_slug, status) VALUES ($1,'event','chess','confirmed')", [A]);
    await db.query("INSERT INTO festival_bookings (buyer_id, kind, item_slug, status) VALUES ($1,'accommodation','stay','paid')", [A]);
    expect(await net(A)).toBe(before + 20);
    await db.query("UPDATE festival_bookings SET status = 'cancelled' WHERE buyer_id = $1 AND kind = 'event'", [A]);
    expect(await net(A)).toBe(before);
  });

  it("refuses redemptions above the balance or without stock", async () => {
    const reward = (await one<{ id: string }>("INSERT INTO neuron_rewards (name, cost, stock) VALUES ('Test coupon', 60, 1) RETURNING id")).id;
    const redeem = async (user: string) => (await one<{ r: { result: string; code?: string } }>("SELECT redeem_neuron_reward($1,$2) AS r", [user, reward])).r;
    expect((await redeem(A)).result).toBe("insufficient"); // A has 0
    expect((await one<{ stock: number }>("SELECT stock FROM neuron_rewards WHERE id = $1", [reward])).stock).toBe(1);
    const ok = await redeem(C); // C has 75
    expect(ok.result).toBe("ok");
    expect(ok.code).toMatch(/^RW-[0-9A-F]{10}$/);
    expect(await net(C)).toBe(15);
    await award(C, 100, "admin_adjustment", "top-up");
    expect((await redeem(C)).result).toBe("out_of_stock");
    expect(await net(C)).toBe(115);
    expect((await one<{ r: { result: string } }>("SELECT use_neuron_redemption($1) AS r", [ok.code])).r.result).toBe("ok");
    expect((await one<{ r: { result: string } }>("SELECT use_neuron_redemption($1) AS r", [ok.code])).r.result).toBe("already_used");
    expect((await one<{ r: { result: string } }>("SELECT use_neuron_redemption('RW-NOPE') AS r")).r.result).toBe("invalid");
  });

  it("approves one social post per day and counts only the highest view bracket", async () => {
    const post = async (kind: string, type: string, url: string) => (await one<{ id: string }>("INSERT INTO neuron_submissions (user_id, kind, content_type, url) VALUES ($1,$2,$3,$4) RETURNING id", [A, kind, type, url])).id;
    const review = async (id: string, featured = false) => (await one<{ r: string }>("SELECT review_neuron_submission($1, true, $2, 'admin') AS r", [id, featured])).r;
    const before = await net(A);
    expect(await review(await post("social", "social_post", "https://instagram.com/p/1"))).toBe("approved");
    expect(await review(await post("social", "social_post", "https://instagram.com/p/2"))).toBe("daily_limit");
    expect(await net(A)).toBe(before + 20);
    const reel = await post("creator", "reel", "https://instagram.com/reel/1");
    expect(await review(reel)).toBe("approved");
    expect(await review(reel)).toBe("already_reviewed");
    expect(await review(await post("creator", "meme", "https://instagram.com/p/3"), true)).toBe("approved");
    expect(await net(A)).toBe(before + 20 + 50 + 100);
    const bonus = async (bracket: number) => (await one<{ r: string }>("SELECT set_neuron_view_bonus($1,$2,'admin') AS r", [reel, bracket])).r;
    expect(await bonus(1000)).toBe("ok");
    expect(await bonus(50000)).toBe("ok");
    expect(await bonus(10000)).toBe("unchanged");
    expect(await net(A)).toBe(before + 170 + 300);
    const wall = (await db.query<{ name: string }>("SELECT name FROM neuron_creators_wall()")).rows;
    expect(wall).toHaveLength(2);
  });

  it("shows only names, colleges and points on the public leaderboards", async () => {
    const board = await db.query("SELECT * FROM neuron_leaderboard('overall')");
    expect(board.fields.map(f => f.name)).toEqual(["place", "name", "college", "points", "tier"]);
    const colleges = (await db.query<{ college: string; members: number }>("SELECT * FROM neuron_college_leaderboard()")).rows;
    expect(colleges[0]?.college).toBe("IGIMS Patna");
  });

  it("lets a signed-in user read only their own ledger and never write to it", async () => {
    await db.exec(`SET request.jwt.claim.sub = '${C}'; SET ROLE authenticated;`);
    try {
      const rows = (await db.query<{ user_id: string }>("SELECT user_id FROM neuron_ledger")).rows;
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every(r => r.user_id === C)).toBe(true);
      expect((await db.query("SELECT user_id FROM neuron_balances")).rows).toHaveLength(1);
      await expect(db.query("INSERT INTO neuron_ledger (user_id, points, reason, source_ref) VALUES ($1, 9999, 'admin_adjustment', 'hack')", [C])).rejects.toThrow(/permission denied/);
      await expect(db.query("UPDATE neuron_ledger SET points = 9999")).rejects.toThrow(/permission denied/);
      await expect(db.query("SELECT award_neurons($1, 9999, 'admin_adjustment', 'hack')", [C])).rejects.toThrow(/permission denied/);
      await expect(db.query("SELECT redeem_neuron_reward($1, gen_random_uuid())", [C])).rejects.toThrow(/permission denied/);
      await expect(db.query("INSERT INTO neuron_redemptions (user_id, reward_id, reward_name, cost, code) SELECT $1, id, name, 1, 'RW-FREE' FROM neuron_rewards LIMIT 1", [C])).rejects.toThrow(/permission denied/);
    } finally { await db.exec("RESET ROLE; RESET request.jwt.claim.sub;"); }
  });
});
