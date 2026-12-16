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
  volunteer_shift: "Volunteer shift", stall_visit: "Sponsor stall visit", social_post: "Social post",
  creator_content: "Creator content", creator_views: "Creator view bonus", redemption: "Reward redeemed", admin_adjustment: "Organiser adjustment",
  ambassador_code_br: "Creator code · BR sign-up", ambassador_code_event: "Creator code · event sign-up", ambassador_code_reversal: "Creator code sign-up refunded", cashout: "Voucher cash-out",
  neural_hunt: "Neural Hunt find", mystery_drop: "Mystery Drop", squad: "Synapse Squad complete", daily_streak: "Daily check-in", streak_bonus: "7-day streak bonus", prediction: "Correct prediction", life_saver: "Life Saver bonus",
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

/** "≈ ₹50" for a Neuron amount at the admin-set value of one Neuron. */
export function inr(points: number, valueInr: number) {
  return `≈ ${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(points * valueInr)}`;
}

export const AMBASSADOR_LEVELS = [
  { name: "Neuron", min: 0, rule: "On approval", perks: ["E-certificate", "Creator badge"] },
  { name: "Synapse", min: 10, rule: "10 paid BR sign-ups", perks: ["Free BR pass", "Fest merch"] },
  { name: "Cortex", min: 50, rule: "50 paid BR sign-ups", perks: ["Free accommodation", "VIP pronite pass", "Certificate signed by the organising committee"] },
  { name: "Crowned Ambassador", min: 150, rule: "150+ paid BR sign-ups, or organisers' top 3", perks: ["Artist meet", "Stage shout-out", "Letter of recommendation", "Trophy", "Invite to next year's core team"] },
] as const;
export const ambassadorLevelNames = ["Neuron", "Synapse", "Cortex", "Crowned Ambassador"] as const;
/** Level from paid BR sign-ups through the creator's code; organisers can mark a top-3 ambassador as Crowned. */
export function ambassadorLevel(paidBr: number, top3: boolean) {
  let index = 0;
  AMBASSADOR_LEVELS.forEach((l, i) => { if (paidBr >= l.min) index = i; });
  if (top3) index = AMBASSADOR_LEVELS.length - 1;
  const level = AMBASSADOR_LEVELS[index] ?? AMBASSADOR_LEVELS[0];
  const next = AMBASSADOR_LEVELS[index + 1] ?? null;
  const percent = next ? Math.min(100, Math.round(((paidBr - level.min) / (next.min - level.min)) * 100)) : 100;
  return { level, index, next, percent, toNext: next ? Math.max(0, next.min - paidBr) : 0 };
}
export const AMBASSADOR_RULES = [
  "You choose only the name of your code. The discount is set by the organisers and can change.",
  "You earn 60 Neurons for each paid Basic Registration and 20 for each paid event registration made with your code.",
  "Neurons are added only when the buyer's payment is confirmed, and removed if it is refunded or cancelled.",
  "You can't use your own code. Each buyer can use a creator code once for BR and once for an event.",
  "Tag @igimsfest and use #Cerebrexia27. No bought views, likes or followers; original and respectful content only.",
  "No patients and no hospital or clinical areas in any content.",
  "Organisers can pause a code or remove Neurons gained unfairly.",
] as const;

const BLOCKED = ["FUCK", "SHIT", "BITCH", "PORN", "NAZI", "RAPE", "CUNT", "SLUT", "WHORE", "DICK", "COCK", "PUSSY", "SEX", "CHUTIYA", "BHOSDI", "MADARCH", "BHENCH", "RANDI", "LAUDA", "LODU"];
/** A creator code name: 4–12 uppercase letters or digits, nothing offensive. Returns an error message or null. */
export function codeNameError(raw: string) {
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,12}$/.test(code)) return "Use 4–12 letters or digits, with no spaces or symbols.";
  if (BLOCKED.some(word => code.includes(word))) return "Choose a different code name.";
  return null;
}
const count = z.number().int().min(0).max(1000000000);
export const applicationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(120),
  college: z.string().trim().min(2, "Enter your college").max(200),
  courseYear: z.string().trim().min(2, "Enter your course and year").max(120),
  city: z.string().trim().min(2, "Enter your city").max(120),
  phone: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().trim().email("Enter a valid email").max(200),
  instagramHandle: z.string().trim().regex(/^@?[A-Za-z0-9._]{1,30}$/, "Enter your Instagram handle"),
  instagramFollowers: count,
  youtubeChannel: z.string().trim().max(200),
  youtubeSubscribers: count,
  idProofPath: z.string().min(1, "Upload your college ID").max(300),
  pitch: z.string().trim().min(10, "Tell us why we should pick you").max(1500),
  desiredCode: z.string().trim().toUpperCase().refine(v => codeNameError(v) === null, "Code name: 4–12 letters or digits, nothing offensive"),
});
export type ApplicationInput = z.infer<typeof applicationSchema>;

export const FEATURES = [
  { id: "hunt", label: "Neural Hunt", note: "Hidden campus QR codes, +25 for each first find; finding all unlocks the Hunter badge." },
  { id: "drops", label: "Mystery Drops", note: "Time-limited QR with a claim limit, +50 each." },
  { id: "squads", label: "Synapse Squads", note: "Squads of 5 by invite code; +40 each once all five have paid BR." },
  { id: "double_hours", label: "Double Neuron Hours", note: "Automatic awards are doubled inside the windows you schedule." },
  { id: "streak", label: "Daily streak", note: "Daily check-in during the fest, +5 a day and +100 for a 7-day streak." },
  { id: "predict", label: "Predict & Win", note: "Members pick an event winner before it locks; +20 for a correct pick." },
  { id: "life_saver", label: "Life Saver bonus", note: "+150 and a badge for blood donation at the fest camp." },
  { id: "cards", label: "Collectible cards", note: "Downloadable card for each tier and ambassador level reached." },
] as const;
export type FeatureId = (typeof FEATURES)[number]["id"];
export type NeuronSettings = { valueInr: number; discountPercent: number; discountCapInr: number; festStart: string | null; festEnd: string | null; cashoutMin: number; doubleNow: boolean; features: Record<FeatureId, boolean> };
