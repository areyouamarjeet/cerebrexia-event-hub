import { z } from "zod";
const https = z.string().trim().url().max(500).refine(u => u.startsWith("https://"), "Use an https:// link");
export const sponsorSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Sponsor name is required").max(120),
  tier: z.string().trim().min(1, "Sponsor type is required").max(60),
  image_url: https,
  website_url: z.union([https, z.literal("")]).transform(v => v || null).nullable(),
  sort_order: z.number().int().min(0).max(9999),
  active: z.boolean(),
});
export type Sponsor = { id: string; name: string; tier: string; image_url: string; website_url: string | null; sort_order: number; active: boolean };
