import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { readFestivalConfig } from "./festival-config.server";

/** Finds a member by festival user ID (CRX-…), BR code (BR-…) or email. */
export async function resolveMember(identifier: string): Promise<{ id: string; name: string } | null> {
  const value = identifier.trim();
  if (!value) return null;
  let id: string | null = null;
  if (/^BR-/i.test(value)) {
    const { data, error } = await supabaseAdmin.from("basic_registration_passes").select("buyer_id").eq("br_code", value.toUpperCase()).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.buyer_id ?? null;
  } else if (value.includes("@")) {
    const { data, error } = await supabaseAdmin.from("profiles").select("id").eq("email", value.toLowerCase()).limit(1).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.id ?? null;
  } else {
    const { data, error } = await supabaseAdmin.from("registration_credentials").select("user_id").eq("user_code", value.toUpperCase()).maybeSingle();
    if (error) throw new Error("Member lookup failed");
    id = data?.user_id ?? null;
  }
  if (!id) return null;
  return { id, name: await memberName(id) };
}
export async function memberName(id: string) {
  const { data } = await supabaseAdmin.from("profiles").select("full_name").eq("id", id).maybeSingle();
  return data?.full_name?.trim() || "Name unavailable";
}
export async function eventTargets() {
  const config = await readFestivalConfig();
  return config.events.flatMap(e => e.variants.map(v => ({ slug: v.slug, title: v.label ? `${e.title} · ${v.label}` : e.title })));
}
export async function stallTargets() {
  const { data, error } = await supabaseAdmin.from("sponsors").select("id,name").eq("active", true).order("sort_order").order("created_at");
  if (error) throw new Error("Stalls could not load");
  return data ?? [];
}
