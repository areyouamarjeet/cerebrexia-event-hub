import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { feedbackSchema, normalizeLink, submissionSchema } from "./neurons";

export type Reward = { id: string; name: string; description: string; category: string; image_url: string | null; cost: number; stock: number };
export const listRewards = createServerFn({ method: "GET" }).handler(async (): Promise<Reward[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("neuron_rewards").select("id,name,description,category,image_url,cost,stock").eq("active", true).order("sort_order").order("created_at");
  if (error) throw new Error("Rewards could not load");
  return data ?? [];
});

export const getLeaderboards = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [overall, creators, colleges] = await Promise.all([
    supabaseAdmin.rpc("neuron_leaderboard", { p_track: "overall" }),
    supabaseAdmin.rpc("neuron_leaderboard", { p_track: "creators" }),
    supabaseAdmin.rpc("neuron_college_leaderboard"),
  ]);
  if (overall.error || creators.error || colleges.error) throw new Error("Leaderboard could not load");
  return { overall: overall.data ?? [], creators: creators.data ?? [], colleges: colleges.data ?? [] };
});

export const getCreatorsWall = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("neuron_creators_wall");
  if (error) throw new Error("Creators Wall could not load");
  return data ?? [];
});

export const getMyNeurons = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase; const uid = context.userId;
  const [balance, history, credentials, submissions, redemptions, feedback, attended, bookings] = await Promise.all([
    db.from("neuron_balances").select("balance,earned,creator_points").eq("user_id", uid).maybeSingle(),
    db.from("neuron_ledger").select("id,points,reason,note,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(15),
    db.from("registration_credentials").select("referral_code,creator_of_year").eq("user_id", uid).single(),
    db.from("neuron_submissions").select("id,kind,content_type,url,status,featured,view_bracket,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(50),
    db.from("neuron_redemptions").select("id,reward_name,cost,code,status,created_at,used_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(50),
    db.from("neuron_event_feedback").select("event_slug").eq("user_id", uid).limit(500),
    db.from("neuron_ledger").select("source_ref").eq("user_id", uid).eq("reason", "event_attendance").limit(500),
    db.from("festival_bookings").select("item_slug,item_title").eq("buyer_id", uid).eq("kind", "event").in("status", ["paid", "confirmed"]).limit(500),
  ]);
  for (const r of [balance, history, credentials, submissions, redemptions, feedback, attended, bookings]) if (r.error) throw new Error("Your Neurons could not load");
  const done = new Set((feedback.data ?? []).map(f => f.event_slug));
  const titles = new Map<string, string>();
  for (const b of bookings.data ?? []) titles.set(b.item_slug, b.item_title);
  for (const a of attended.data ?? []) if (!titles.has(a.source_ref)) titles.set(a.source_ref, "");
  return {
    balance: balance.data?.balance ?? 0, earned: balance.data?.earned ?? 0, creatorPoints: balance.data?.creator_points ?? 0,
    referralCode: credentials.data?.referral_code ?? "", creatorOfYear: credentials.data?.creator_of_year ?? false,
    history: history.data ?? [], submissions: submissions.data ?? [], redemptions: redemptions.data ?? [],
    feedbackEvents: [...titles].filter(([slug]) => !done.has(slug)).map(([slug, title]) => ({ slug, title })),
  };
});

export const claimReferral = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ code: z.string().trim().min(4).max(20).regex(/^[A-Za-z0-9]+$/) }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("claim_neuron_referral", { p_user: context.userId, p_code: data.code });
    if (error) throw new Error("Referral could not be saved");
    return { result: result ?? "invalid" };
  });

export const submitContent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(submissionSchema)
  .handler(async ({ data, context }) => {
    const social = data.contentType === "social_post";
    const url = normalizeLink(data.url, social);
    if (!url) return { ok: false as const, error: social ? "Use an https link to your public post." : "Use an Instagram or YouTube link (https)." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error: countError } = await supabaseAdmin.from("neuron_submissions").select("id", { count: "exact", head: true }).eq("user_id", context.userId).eq("status", "pending");
    if (countError) throw new Error("Submission could not be saved");
    if ((count ?? 0) >= 20) return { ok: false as const, error: "You have 20 posts waiting for review. Please wait for the organisers." };
    const { error } = await supabaseAdmin.from("neuron_submissions").insert({ user_id: context.userId, kind: social ? "social" : "creator", content_type: data.contentType, url, referral_link: data.referralLink || null });
    if (error?.code === "23505") return { ok: false as const, error: "You already submitted this link." };
    if (error) throw new Error("Submission could not be saved");
    return { ok: true as const, error: null };
  });

export const submitFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(feedbackSchema)
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [booking, attendance] = await Promise.all([
      supabaseAdmin.from("festival_bookings").select("id").eq("buyer_id", context.userId).eq("kind", "event").eq("item_slug", data.slug).in("status", ["paid", "confirmed"]).limit(1),
      supabaseAdmin.from("neuron_ledger").select("id").eq("user_id", context.userId).eq("reason", "event_attendance").eq("source_ref", data.slug).limit(1),
    ]);
    if (booking.error || attendance.error) throw new Error("Feedback could not be saved");
    if (!booking.data.length && !attendance.data.length) return { ok: false as const, error: "Feedback opens for events you registered for or attended." };
    const { error } = await supabaseAdmin.from("neuron_event_feedback").insert({ user_id: context.userId, event_slug: data.slug, rating: data.rating, comment: data.comment });
    if (error?.code === "23505") return { ok: false as const, error: "You already gave feedback for this event." };
    if (error) throw new Error("Feedback could not be saved");
    const { error: awardError } = await supabaseAdmin.rpc("award_neurons", { p_user: context.userId, p_points: 10, p_reason: "event_feedback", p_source_ref: data.slug });
    if (awardError) throw new Error("Feedback saved, but Neurons could not be added. Contact the organisers.");
    return { ok: true as const, error: null };
  });

const redeemResult = z.object({ result: z.enum(["ok", "unavailable", "out_of_stock", "insufficient"]), code: z.string().optional() });
export const redeemReward = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ rewardId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: raw, error } = await supabaseAdmin.rpc("redeem_neuron_reward", { p_user: context.userId, p_reward: data.rewardId });
    if (error) throw new Error("Redemption failed. No Neurons were spent.");
    const parsed = redeemResult.parse(raw);
    const messages = { ok: null, unavailable: "This reward is no longer available.", out_of_stock: "This reward is out of stock.", insufficient: "You don't have enough Neurons for this reward." };
    return { ok: parsed.result === "ok", code: parsed.code ?? null, error: messages[parsed.result] };
  });
