import { z } from "zod";

export const TIERS = [
  { name: "Intern", min: 0, perks: ["Digital certificate"] },
  { name: "Resident", min: 300, perks: ["Merch discount", "Priority pronite queue"] },
  { name: "Consultant", min: 700, perks: ["Free fest T-shirt", "Front-zone pronite entry"] },
  { name: "Crowned Intellect", min: 1500, perks: ["VIP pass", "Artist meet", "Stage shout-out"] },
] as const;
export type TierName = (typeof TIERS)[number]["name"];

/** Tier and progress from lifetime Neurons earned (redemptions never lower a tier). */
export function tierProgress(earned: number) {
  const total = Math.max(0, Math.floor(earned));
  let index = 0;
  TIERS.forEach((t, i) => { if (total >= t.min) index = i; });
  const tier = TIERS[index] ?? TIERS[0];
  const next = TIERS[index + 1] ?? null;
  const percent = next ? Math.min(100, Math.round(((total - tier.min) / (next.min - tier.min)) * 100)) : 100;
  return { tier, next, percent, toNext: next ? next.min - total : 0 };
}

export const EARN_RULES = [
  { label: "Basic Registration (BR) paid", points: "+50", note: "Added when your payment is confirmed" },
  { label: "Event registration", points: "+20", note: "Each paid or confirmed event" },
  { label: "Event attendance", points: "+30", note: "QR scan by a volunteer, once per event" },
  { label: "Winning an event", points: "+200 / +150 / +100", note: "1st, 2nd and 3rd place" },
  { label: "Refer a friend", points: "+50", note: "When your friend's BR payment is confirmed" },
  { label: "Volunteer shift", points: "+100", note: "Added by organisers after a completed shift" },
  { label: "Sponsor stall visit", points: "+15", note: "QR scan at the stall, once per stall" },
  { label: "Event feedback", points: "+10", note: "Once per event you registered for or attended" },
  { label: "Social post", points: "+20", note: "#Cerebrexia27 tagging @igimsfest, one approved post per day" },
] as const;

export const CONTENT_TYPES = [
  { id: "reel", label: "Reel", points: "50" },
  { id: "collab_post", label: "Collab post", points: "100" },
  { id: "vlog", label: "Vlog", points: "150" },
  { id: "promo", label: "Promo / countdown", points: "75" },
  { id: "meme", label: "Meme", points: "30 (100 if featured)" },
  { id: "photo", label: "Photo", points: "50 if picked for the gallery" },
  { id: "youtube_recap", label: "YouTube recap", points: "200" },
  { id: "social_post", label: "Social post (#Cerebrexia27)", points: "20" },
] as const;
export const contentTypeIds = ["reel", "collab_post", "vlog", "promo", "meme", "photo", "youtube_recap", "social_post"] as const;
export type ContentType = (typeof contentTypeIds)[number];
export const contentLabel = (id: string) => CONTENT_TYPES.find(c => c.id === id)?.label ?? id;

export const VIEW_BRACKETS = [
  { views: 1000, label: "1,000+ views", bonus: 50 },
  { views: 10000, label: "10,000+ views", bonus: 150 },
  { views: 50000, label: "50,000+ views", bonus: 300 },
] as const;
export const CREATOR_TIERS = [
  { name: "Creator", rule: "1 approved post" },
  { name: "Featured Creator", rule: "500+ creator Neurons" },
  { name: "Official Creator", rule: "1,500+ creator Neurons" },
  { name: "Creator of the Year", rule: "Chosen by the organisers" },
] as const;
export function creatorTier(points: number, approved: number, ofYear: boolean) {
  if (ofYear) return "Creator of the Year";
  if (points >= 1500) return "Official Creator";
  if (points >= 500) return "Featured Creator";
  return approved >= 1 ? "Creator" : null;
}
export const CREATOR_RULES = [
  "Tag @igimsfest and use #Cerebrexia27.",
  "No bought views, likes or followers.",
  "Original and respectful content only.",
  "No patients and no hospital or clinical areas in any content.",
] as const;
export const WIN_POINTS = { 1: 200, 2: 150, 3: 100 } as const;

export const REASON_LABELS: Record<string, string> = {
  br_paid: "Basic Registration paid", br_paid_reversal: "Basic Registration refunded",
  event_registration: "Event registration", event_registration_reversal: "Event registration refunded",
  event_attendance: "Event attendance", event_win: "Event winner", referral: "Friend referred", referral_reversal: "Referral reversed",
  volunteer_shift: "Volunteer shift", stall_visit: "Sponsor stall visit", event_feedback: "Event feedback", social_post: "Social post",
  creator_content: "Creator content", creator_views: "Creator view bonus", redemption: "Reward redeemed", admin_adjustment: "Organiser adjustment",
};

const CREATOR_HOSTS = ["instagram.com", "youtube.com", "youtu.be"];
const SOCIAL_HOSTS = [...CREATOR_HOSTS, "x.com", "twitter.com", "facebook.com", "threads.net", "threads.com"];
/** Returns a canonical https link (tracking parameters removed) or null when the site is not allowed. */
export function normalizeLink(raw: string, social: boolean): string | null {
  let url: URL;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m)\./, "");
  if (!(social ? SOCIAL_HOSTS : CREATOR_HOSTS).includes(host)) return null;
  const path = url.pathname.replace(/\/+$/, "");
  if (!path) return null;
  const video = host === "youtube.com" ? url.searchParams.get("v") : null;
  return `https://${host}${path}${video ? `?v=${encodeURIComponent(video)}` : ""}`.slice(0, 500);
}
export const submissionSchema = z.object({
  contentType: z.enum(contentTypeIds),
  url: z.string().trim().min(1, "Paste the link to your post").max(500),
  referralLink: z.string().trim().max(500).optional(),
});
export const feedbackSchema = z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/), rating: z.number().int().min(1).max(5), comment: z.string().trim().max(1000) });
export const rewardSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Reward name is required").max(120),
  description: z.string().trim().max(500),
  category: z.string().trim().min(1, "Category is required").max(60),
  image_url: z.string().trim().max(500).refine(v => v === "" || v.startsWith("https://"), "Use an https:// image link"),
  cost: z.number().int().min(1).max(100000),
  stock: z.number().int().min(0).max(100000),
  active: z.boolean(),
  sort_order: z.number().int().min(0).max(9999),
});
export type RewardInput = z.infer<typeof rewardSchema>;
