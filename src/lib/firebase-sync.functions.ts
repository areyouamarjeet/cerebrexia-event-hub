import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { writeRegistrationToFirestore } from "./firebase-sync.server";

/** Copies the signed-in user's own profile and festival IDs to Firebase. Reads go through the user's RLS-scoped client. */
export const syncRegistrationToFirebase = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from("profiles").select("full_name, email, college, location, mobile").eq("id", userId).maybeSingle(),
      supabase.from("registration_credentials").select("user_code, br_code, br_requested_at, payment_status, paid_at").eq("user_id", userId).maybeSingle(),
    ]);
    if (!p) return { synced: false, error: "No profile" };
    try {
      return await writeRegistrationToFirestore(userId, {
        full_name: p.full_name, email: p.email, college: p.college, location: p.location, mobile: p.mobile,
        user_id: c?.user_code ?? null, br_id: c?.br_code ?? null, br_requested_at: c?.br_requested_at ?? null,
        payment_status: c?.payment_status ?? null, paid_at: c?.paid_at ?? null, synced_at: new Date().toISOString(),
      });
    } catch (e) {
      console.error("Firebase sync failed", e);
      return { synced: false, error: "Firebase sync failed" };
    }
  });
