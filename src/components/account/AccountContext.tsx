import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const AccountContext = createContext<{ user: User | null; ready: boolean }>({ user: null, ready: false });
export function AccountProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const client = useQueryClient();
  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setReady(true); } });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null); setReady(true);
      if (event === "SIGNED_OUT") client.removeQueries({ queryKey: ["festival-account"] });
      else void client.invalidateQueries({ queryKey: ["festival-account"] });
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, [client]);
  return <AccountContext.Provider value={{ user, ready }}>{children}</AccountContext.Provider>;
}
export function useAccount() { return useContext(AccountContext); }
export function useAccountDetails() {
  const { user, ready } = useAccount();
  const query = useQuery({
    queryKey: ["festival-account", user?.id], enabled: Boolean(user),
    queryFn: async () => {
      if (!user) throw new Error("Sign in required");
      const [profile, credentials] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("registration_credentials").select("*").eq("user_id", user.id).single(),
      ]);
      if (profile.error) throw profile.error;
      if (credentials.error) throw credentials.error;
      return { profile: profile.data, credentials: credentials.data };
    },
  });
  return { user, ready, ...query };
}
