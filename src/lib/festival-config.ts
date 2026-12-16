import { z } from "zod";
import { eventCategories, events } from "@/components/site/content";
import { formsForEvent } from "./festival-registration";
import { guidelines } from "@/components/site/guidelines";

const fee = z.number().min(0).max(1000000).multipleOf(0.01);
export const fieldSchema = z.object({ entry_id: z.string().min(1).max(100), label: z.string().min(1).max(300), type: z.enum(["short_text", "paragraph", "radio", "checkbox", "dropdown", "file_upload"]), required: z.boolean(), options: z.array(z.string().min(1).max(200)).max(50).optional(), help: z.string().max(1000).optional() });
export const managedEventSchema = z.object({
  id: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/), title: z.string().trim().min(1).max(150), emoji: z.string().max(20), cat: z.enum(eventCategories), img: z.string().refine(v => v.startsWith("/__l5e/assets-v1/") || z.url().safeParse(v).success && v.startsWith("https://"), "Use a secure image URL or a project asset"), active: z.boolean(),
  guidelines: z.string().max(30000),
  variants: z.array(z.object({ slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/), label: z.string().nullable(), form: z.object({ title: z.string().min(1).max(150), description: z.string().max(20000), fields: z.array(fieldSchema).max(100), fee, feeNote: z.string().max(500), extraFee: fee, groupFee: fee, bundleFee: fee }) })).max(20),
});
export const configSchema = z.object({ brFee: fee.min(1), stayFee: fee, events: z.array(managedEventSchema).max(200) }).superRefine((v, ctx) => {
  const ids = v.events.map(e => e.id); const slugs = v.events.flatMap(e => e.variants.map(f => f.slug));
  if (new Set(ids).size !== ids.length || new Set(slugs).size !== slugs.length || new Set(v.events.map(e => e.title.toLowerCase())).size !== v.events.length) ctx.addIssue({ code: "custom", message: "Event names and registration IDs must be unique" });
  for (const e of v.events) for (const variant of e.variants) if (new Set(variant.form.fields.map(f => f.entry_id)).size !== variant.form.fields.length) ctx.addIssue({ code: "custom", message: "Form field IDs must be unique" });
});
export type FestivalConfig = z.infer<typeof configSchema>;
export type ManagedEvent = z.infer<typeof managedEventSchema>;
export function defaultFestivalConfig(): FestivalConfig {
  return configSchema.parse({ brFee: 2000, stayFee: 150, events: events.map((e, i) => ({ ...e, id: `event-${i + 1}`, active: true, guidelines: (guidelines[e.title]?.blocks ?? []).map(b => "items" in b ? b.items.join("\n") : b.text).join("\n\n"), variants: formsForEvent(e.title).map(v => ({ slug: v.slug, label: v.label, form: { ...v.form, extraFee: v.slug === "badminton" ? 100 : 0, groupFee: v.slug === "desi-soiree-prom-night" ? 100 : v.form.fee * 2, bundleFee: v.slug === "nazariya-photography" ? 70 : 0 } })) })) });
}
export function configuredForms(config: FestivalConfig) { return Object.fromEntries(config.events.flatMap(e => e.variants.map(v => [v.slug, v.form]))); }
export function configuredBRIncluded(slug: string, config: FestivalConfig) {
  const event = config.events.find(e => e.variants.some(v => v.slug === slug));
  return Boolean(event && event.cat !== "Sports" && !["suture-workshop", "trauma-code-bls-acls-workshop"].includes(slug));
}
export const promoSchema = z.object({ code: z.string().trim().toUpperCase().min(1).max(40).regex(/^[A-Z0-9_-]+$/), discount_type: z.enum(["percentage", "amount"]), percent_off: z.number().min(0).max(100), amount_off: fee, active: z.boolean(), max_off: fee.nullable().optional() }).refine(v => v.discount_type === "percentage" ? v.percent_off > 0 : v.amount_off > 0, { message: "Use a percentage up to 100, or a positive rupee discount" });
export type ManagedPromo = z.infer<typeof promoSchema>;
export function discountRupees(subtotal: number, promo: ManagedPromo | null) {
  if (!promo || !promo.active) return 0;
  const raw = promo.discount_type === "amount" ? promo.amount_off : subtotal * promo.percent_off / 100;
  // Creator codes carry a rupee cap on percentage discounts.
  const discount = promo.discount_type === "percentage" && promo.max_off != null ? Math.min(raw, promo.max_off) : raw;
  // Razorpay needs a positive order; keep at least ₹1 payable for BR.
  return Math.min(Math.max(0, subtotal - 1), Math.round(discount * 100) / 100);
}
