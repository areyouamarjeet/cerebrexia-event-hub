import { z } from "zod";
import source from "@/components/account/event-forms.json";
import { events } from "@/components/site/content";
import type { FestivalConfig } from "./festival-config";

export type FormField = { entry_id: string; label: string; type: string; required: boolean; options?: string[] | undefined; help?: string | undefined };
export type EventForm = { title: string; description: string; fields: FormField[]; fee: number; feeNote: string; extraFee?: number; groupFee?: number; bundleFee?: number };
export const eventForms: Record<string, EventForm> = source.forms;
const mapping: Record<string, string | { label: string; slug: string }[]> = source.mapping;
for (const [slug, title] of [["mix-cricket", "Mix Cricket"], ["kho-kho", "Kho Kho"]] as const) {
  eventForms[slug] = { title, description: "Free event registration · Cerebrexia '27, IGIMS Patna", fee: 0, feeNote: "Free", fields: [
    { entry_id: "name", label: "Participant / Captain name", type: "short_text", required: true },
    { entry_id: "contact", label: "Contact number", type: "short_text", required: true },
    { entry_id: "college", label: "College / institution (with place and state)", type: "short_text", required: true },
    { entry_id: "course", label: "Course", type: "short_text", required: true },
    { entry_id: "batch", label: "Batch", type: "short_text", required: true },
    { entry_id: "id", label: "College ID proof", type: "file_upload", required: true },
  ] };
  mapping[title.toLowerCase()] = slug;
}
export type Answers = Record<string, string | string[]>;
export const STAY_DATES = ["2027-12-17", "2027-12-18", "2027-12-19", "2027-12-20"] as const;
export const ID_BUCKET = "registration-id-proofs";
export const MAX_ID_BYTES = 5 * 1024 * 1024;
export const ID_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export function formsForEvent(title: string, config?: FestivalConfig) {
  if (config) return config.events.find(e => e.title === title && e.active)?.variants ?? [];
  const match = mapping[title.toLowerCase()];
  const variants = typeof match === "string" ? [{ label: null, slug: match }] : match ?? [];
  return variants.flatMap(v => { const form = eventForms[v.slug]; return form ? [{ ...v, form }] : []; });
}

export const bookingInput = z.object({
  orderId: z.string().uuid(),
  kind: z.enum(["event", "accommodation"]),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  answers: z.record(z.string().max(100), z.union([z.string().trim().max(1000), z.array(z.string().max(200)).max(20)])),
  promoCode: z.string().trim().max(40).optional(),
});
export type BookingInput = z.infer<typeof bookingInput>;

export function validateAnswers(kind: BookingInput["kind"], slug: string, answers: Answers, config?: FestivalConfig) {
  if (kind === "accommodation") {
    z.enum(["BOYS", "GIRLS"]).parse(answers["lodging"]);
    z.array(z.enum(STAY_DATES)).min(1).max(4).refine(a => new Set(a).size === a.length).parse(answers["dates"]);
    if (answers["rules"] !== "accepted") throw new Error("Accept the hostel rules");
    return;
  }
  const form = config ? config.events.filter(e => e.active).flatMap(e => e.variants).find(v => v.slug === slug)?.form : eventForms[slug];
  if (!form) throw new Error("Registration is not open for this event yet");
  for (const field of form.fields) {
    const value = answers[field.entry_id];
    const present = Array.isArray(value) ? value.length > 0 : typeof value === "string" && value.trim().length > 0;
    if (!present) { if (field.required) throw new Error(`Complete ${field.label.trim()}`); continue; }
    if (field.type === "checkbox") {
      if (!Array.isArray(value) || new Set(value).size !== value.length || value.some(v => !field.options?.includes(v))) throw new Error(`Invalid ${field.label}`);
    } else {
      if (typeof value !== "string") throw new Error(`Invalid ${field.label}`);
      if (["radio", "dropdown"].includes(field.type) && field.options && !field.options.includes(value)) throw new Error(`Invalid ${field.label}`);
      if (/email/i.test(field.label)) z.string().email().parse(value);
      if (/contact|phone/i.test(field.label) && !/along with/i.test(field.label) && !/whatsapp contact/i.test(field.label)) {
        if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(value)) throw new Error(`Enter a valid mobile number for ${field.label}`);
      }
    }
  }
  if (slug === "desi-soiree-prom-night" && answers["pricing-category"] === "Couples" && (!answers["prom_partner_name"] || !answers["prom_partner_phone"])) throw new Error("Enter your partner's name and contact number");
}

function selected(answers: Answers, key: string) {
  const value = answers[key];
  return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
}
export function hasPaidBR(orders: readonly { status: string }[], credentials?: { payment_status: string } | null) {
  return orders.some(order => order.status === "paid") || credentials?.payment_status === "paid";
}

export function eventIncludedWithBR(slug: string, config?: FestivalConfig) {
  if (config) return config.events.some(e => e.cat !== "Sports" && e.variants.some(v => v.slug === slug)) && !["trauma-code-bls-acls-workshop", "suture-workshop"].includes(slug);
  if (!eventForms[slug] || ["trauma-code-bls-acls-workshop", "suture-workshop"].includes(slug)) return false;
  return !events.some(event => event.cat === "Sports" && formsForEvent(event.title).some(variant => variant.slug === slug));
}

export function bookingFeePaise(kind: BookingInput["kind"], slug: string, answers: Answers, paidBR = false, config?: FestivalConfig) {
  if (kind === "accommodation") {
    const dates = z.array(z.enum(STAY_DATES)).min(1).max(4).refine(a => new Set(a).size === a.length).parse(answers["dates"]);
    return Math.round(dates.length * (config?.stayFee ?? 150) * 100);
  }
  const form = config ? config.events.flatMap(e => e.variants).find(v => v.slug === slug)?.form : eventForms[slug];
  if (!form) throw new Error("Event fee is not available yet");
  if (paidBR && eventIncludedWithBR(slug, config)) return 0;
  let rupees = form.fee;
  if (slug === "carrom") rupees = form.fee * z.coerce.number().int().min(1).max(2).parse(answers["entry.530135131"]);
  if (slug === "badminton") { const games = selected(answers, "entry.1068738667"); if (!games.length) throw new Error("Select at least one game"); rupees = form.fee + (games.length - 1) * (form.extraFee ?? 100); }
  if (slug === "athletics") { const games = selected(answers, "entry.809031194"); if (!games.length) throw new Error("Select at least one athletics event"); rupees = games.length * form.fee; }
  const groupSlugs = ["venust-fashion-show", "dharohar", "flamenco-dance", "abhinay-theatre-drama", "cinematica"];
  if (groupSlugs.includes(slug)) {
    const category = form.fields.find(f => /category/i.test(f.label));
    const value = category ? answers[category.entry_id] : null;
    if (typeof value !== "string" || !["solo", "group"].includes(value.toLowerCase())) throw new Error("Select Solo or Group");
    rupees = value.toLowerCase() === "group" ? form.groupFee ?? form.fee * 2 : form.fee;
  }
  if (slug === "nazariya-photography") { const count = z.coerce.number().int().min(1).max(3).parse(answers["pricing-count"]); rupees = count === 3 ? form.bundleFee ?? 70 : count * form.fee; }
  if (slug === "stardust") rupees = z.coerce.number().int().min(1).max(100).parse(answers["pricing-count"]) * form.fee;
  if (slug === "desi-soiree-prom-night") rupees = z.enum(["Single", "Couples"]).parse(answers["pricing-category"]) === "Couples" ? form.groupFee ?? 100 : form.fee;
  return Math.round(rupees * 100);
}

export function validIdBytes(bytes: Uint8Array) {
  return (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    || (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47)
    || (new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-")
    || (new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP");
}