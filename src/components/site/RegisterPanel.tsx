import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export const detailsSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  college: z.string().trim().min(2, "Enter your college").max(150),
  location: z.string().trim().min(2, "Enter your city / state").max(100),
  mobile: z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});
type Details = z.infer<typeof detailsSchema>;
const empty: Details = { full_name: "", college: "", location: "", mobile: "" };

function GoogleG() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
  );
}

export function RegisterPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<Details>(empty);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Details, string>>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => { setUser(data.user); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) { setForm(empty); setSaved(false); return; }
    supabase.from("profiles").select("full_name, college, location, mobile").eq("id", user.id).maybeSingle().then(({ data }) => {
      const f = { full_name: data?.full_name ?? (user.user_metadata["full_name"] as string | undefined) ?? "", college: data?.college ?? "", location: data?.location ?? "", mobile: data?.mobile ?? "" };
      setForm(f);
      setSaved(detailsSchema.safeParse(f).success);
    });
  }, [user]);

  async function signIn() {
    setMsg(null);
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (r.error) setMsg("Google sign-in didn't complete. Please try again.");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    const parsed = detailsSchema.safeParse(form);
    if (!parsed.success) {
      const errs: typeof errors = {};
      for (const i of parsed.error.issues) errs[i.path[0] as keyof Details] = i.message;
      setErrors(errs); return;
    }
    setErrors({}); setBusy(true);
    const { error } = await supabase.from("profiles").upsert({ id: user.id, email: user.email ?? null, ...parsed.data, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) { setMsg("Couldn't save your details. Please try again."); return; }
    setSaved(true); setEditing(false); setMsg(null);
  }

  const box = "mx-auto mt-12 max-w-xl rounded-3xl border border-primary/40 bg-card p-7 text-left glow";
  if (!ready) return <div className={box}><p className="text-sm text-muted-foreground">Loading…</p></div>;

  if (!user) return (
    <div className={box}>
      <h3 className="font-display text-2xl font-bold">REGISTER WITH GOOGLE</h3>
      <p className="mt-2 text-sm text-muted-foreground">Sign in with your Google account, then add your college, location and mobile number to complete registration.</p>
      <button type="button" onClick={signIn} className="mt-6 inline-flex items-center gap-[10px] rounded-full border border-[#8E918F] bg-[#131314] py-2.5 pr-3 pl-3 text-sm font-medium text-[#E3E3E3]">
        <GoogleG />Continue with Google
      </button>
      {msg && <p role="alert" className="mt-3 text-sm text-destructive">{msg}</p>}
    </div>
  );

  if (saved && !editing) return (
    <div className={box}>
      <p className="text-[11px] tracking-[0.25em] text-primary uppercase">Registration complete</p>
      <h3 className="mt-2 font-display text-2xl font-bold">WELCOME, {form.full_name.toUpperCase()}</h3>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-muted-foreground">Email</dt><dd className="break-all font-semibold">{user.email}</dd></div>
        <div><dt className="text-muted-foreground">Mobile</dt><dd className="font-semibold">{form.mobile}</dd></div>
        <div><dt className="text-muted-foreground">College</dt><dd className="font-semibold">{form.college}</dd></div>
        <div><dt className="text-muted-foreground">Location</dt><dd className="font-semibold">{form.location}</dd></div>
      </dl>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={() => setEditing(true)} className="rounded-full border border-border px-4 py-2 text-xs font-semibold tracking-wider uppercase hover:border-primary">Edit details</button>
        <button type="button" onClick={() => supabase.auth.signOut()} className="rounded-full border border-border px-4 py-2 text-xs font-semibold tracking-wider uppercase hover:border-primary">Sign out</button>
      </div>
    </div>
  );

  const field = (k: keyof Details, label: string, type = "text", auto?: string) => (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input type={type} autoComplete={auto} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        className="mt-1 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-hidden focus:border-primary" />
      {errors[k] && <span className="mt-1 block text-xs text-destructive">{errors[k]}</span>}
    </label>
  );

  return (
    <form onSubmit={submit} className={box} noValidate>
      <h3 className="font-display text-2xl font-bold">COMPLETE YOUR DETAILS</h3>
      <p className="mt-1 text-sm text-muted-foreground">Signed in as {user.email}</p>
      <div className="mt-6 space-y-4">
        {field("full_name", "Full name", "text", "name")}
        {field("college", "College / Institute", "text", "organization")}
        {field("location", "Location (City, State)", "text", "address-level2")}
        {field("mobile", "Mobile number", "tel", "tel")}
      </div>
      {msg && <p role="alert" className="mt-3 text-sm text-destructive">{msg}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" disabled={busy} className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold tracking-wider text-primary-foreground uppercase disabled:opacity-60">{busy ? "Saving…" : "Complete registration"}</button>
        <button type="button" onClick={() => supabase.auth.signOut()} className="rounded-full border border-border px-4 py-2 text-xs font-semibold tracking-wider uppercase">Sign out</button>
      </div>
    </form>
  );
}
