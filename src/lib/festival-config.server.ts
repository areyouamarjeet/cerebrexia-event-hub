import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { configSchema, defaultFestivalConfig } from "./festival-config";
export async function readFestivalConfig() {
  const { data, error } = await supabaseAdmin.from("festival_configuration").select("config").eq("id", "site").single();
  if (error) throw error;
  const config = configSchema.parse(data.config);
  return config.events.length ? config : { ...defaultFestivalConfig(), brFee: config.brFee, stayFee: config.stayFee };
}
