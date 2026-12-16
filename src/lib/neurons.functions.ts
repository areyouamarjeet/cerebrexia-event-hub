import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeLink, submissionSchema } from "./neurons";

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

export const getNeuronSettings = createServerFn({ method: "GET" }).handler(async () => {
  const { publicNeuronSettings } = await import("./neurons.server");
  return publicNeuronSettings();
});

export const getMyNeurons = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const db = context.supabase; const uid = context.userId;
  const [balance, history, credentials, submissions, redemptions, role] = await Promise.all([
    db.from("neuron_balances").select("balance,earned,creator_points").eq("user_id", uid).maybeSingle(),
    db.from("neuron_ledger").select("id,points,reason,note,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(15),
    db.from("registration_credentials").select("referral_code,creator_of_year").eq("user_id", uid).single(),
    db.from("neuron_submissions").select("id,kind,content_type,url,status,featured,view_bracket,created_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(50),
    db.from("neuron_redemptions").select("id,reward_name,cost,code,status,created_at,used_at").eq("user_id", uid).order("created_at", { ascending: false }).limit(50),
    db.rpc("has_role", { _user_id: uid, _role: "ambassador" }),
  ]);
  for (const r of [balance, history, credentials, submissions, redemptions, role]) if (r.error) throw new Error("Your Neurons could not load");
  return {
    balance: balance.data?.balance ?? 0, earned: balance.data?.earned ?? 0, creatorPoints: balance.data?.creator_points ?? 0,
    referralCode: credentials.data?.referral_code ?? "", creatorOfYear: credentials.data?.creator_of_year ?? false, isAmbassador: role.data === true,
    history: history.data ?? [], submissions: submissions.data ?? [], redemptions: redemptions.data ?? [],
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
