import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { adminStatus, getAdminData, unlockAdmin } from "@/lib/admin.functions";
import { images } from "@/components/site/content";
export const Route = createFileRoute("/admin")({
  loader: async () => { const status = await adminStatus(); return status.unlocked ? await getAdminData() : null; },
  head: () => ({ meta: [{ title: "Private Administration | Cerebrexia '27" }, { name: "description", content: "Private Cerebrexia festival administration." }, { property: "og:title", content: "Private Administration | Cerebrexia '27" }, { property: "og:description", content: "Private Cerebrexia festival administration." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow, noarchive" }] }),
  component: AdminPage,
});
function AdminPage() {
  const data = Route.useLoaderData(); const router = useRouter(); const unlock = useServerFn(unlockAdmin);
  const [password, setPassword] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  if (data) return <AdminWorkspace initial={data} />;
  return <main className="flex min-h-screen items-center justify-center px-5"><form className="w-full max-w-sm" onSubmit={async e => { e.preventDefault(); setBusy(true); setError(""); try { const result = await unlock({ data: { password } }); setPassword(""); if (!result.ok) setError(result.error ?? "Access denied"); else await router.invalidate(); } catch { setError("Admin access is unavailable. Try again shortly."); } finally { setBusy(false); } }}><img src={images.logo} alt="Cerebrexia" className="mx-auto size-24 rounded-full object-contain" /><p className="mt-6 text-center text-xs text-accent">CEREBREXIA '27</p><h1 className="mt-2 text-center font-display text-2xl font-bold">PRIVATE ADMIN</h1><label className="mt-8 block text-sm" htmlFor="admin-password">Admin password</label><input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-2 w-full rounded-sm border border-border bg-background px-4 py-3 outline-hidden focus:border-primary" /><Button type="submit" disabled={busy} className="mt-4 w-full"><LockKeyhole />{busy ? "Checking…" : "Unlock admin"}</Button>{error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}</form></main>;
}
