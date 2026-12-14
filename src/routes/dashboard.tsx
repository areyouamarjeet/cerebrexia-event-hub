import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/account/AccountPages";
import { SiteLayout } from "@/components/site/Home";
export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [
    { title: "My Dashboard | Cerebrexia '27" },
    { name: "description", content: "Your Cerebrexia profile, festival user ID and Basic Registration pass status." },
    { property: "og:title", content: "My Dashboard | Cerebrexia '27" },
    { property: "og:description", content: "Manage your Cerebrexia festival profile and registration." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { name: "robots", content: "noindex" },
  ] }),
  component: () => <SiteLayout><Dashboard /></SiteLayout>,
});
