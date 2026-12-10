import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GateScanner } from "@/components/admin/GateScanner";
import { adminStatus } from "@/lib/admin.functions";
export const Route = createFileRoute("/admin_/gate")({
  loader: () => adminStatus(),
  head: () => ({ meta: [
    { title: "BR Gate Check | Cerebrexia '27" },
    { name: "description", content: "Private organiser BR pass verification and nightly gate entry." },
    { property: "og:title", content: "BR Gate Check | Cerebrexia '27" },
    { property: "og:description", content: "Private organiser BR pass verification and nightly gate entry." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow, noarchive" },
  ] }),
  component: GatePage,
});
function GatePage() {
  const status = Route.useLoaderData();
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8"><Button asChild variant="outline"><Link to="/admin">Back to admin</Link></Button><h1 className="mt-8 font-display text-3xl font-bold">BR GATE CHECK</h1>{status.unlocked ? <GateScanner /> : <div className="mt-6"><p>Admin password required.</p><Button asChild className="mt-4"><Link to="/admin">Unlock in admin</Link></Button></div>}</main>;
}
