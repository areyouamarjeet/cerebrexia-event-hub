import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { sponsorSchema, type Sponsor } from "./sponsors";
const cols = "id,name,tier,image_url,website_url,sort_order,active";
export const listSponsors = createServerFn({ method: "GET" }).handler(async (): Promise<Sponsor[]> => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("sponsors").select(cols).eq("active", true).order("sort_order").order("created_at");
  if (error) return [];
  return data ?? [];
});
export const adminListSponsors = createServerFn({ method: "GET" }).handler(async (): Promise<Sponsor[]> => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("sponsors").select(cols).order("sort_order").order("created_at");
  if (error) throw new Error("Sponsors could not load");
  return data ?? [];
});
export const saveSponsor = createServerFn({ method: "POST" }).inputValidator(sponsorSchema).handler(async ({ data }) => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { id, ...row } = data;
  const { error } = id ? await supabaseAdmin.from("sponsors").update(row).eq("id", id) : await supabaseAdmin.from("sponsors").insert(row);
  if (error) throw new Error("Sponsor could not be saved"); return { ok: true };
});
export const deleteSponsor = createServerFn({ method: "POST" }).inputValidator(z.object({ id: z.string().uuid() })).handler(async ({ data }) => {
  const { requireAdmin } = await import("./admin.server"); await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("sponsors").delete().eq("id", data.id);
  if (error) throw new Error("Sponsor could not be removed"); return { ok: true };
});
