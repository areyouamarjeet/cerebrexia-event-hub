import { createFileRoute } from "@tanstack/react-router";
import { BasicRegistration } from "@/components/account/AccountPages";
import { SiteLayout } from "@/components/site/Home";
export const Route = createFileRoute("/basic-registration")({
  head: () => ({ meta: [
    { title: "Basic Registration — Pronite Pass | Cerebrexia '27" },
    { name: "description", content: "Register for a Cerebrexia single Pronite pass covering Opening Night, Star Night and Pro Night." },
    { property: "og:title", content: "Basic Registration | Cerebrexia '27" },
    { property: "og:description", content: "Your three-night Cerebrexia pass and personal BR ID." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: () => <SiteLayout><BasicRegistration /></SiteLayout>,
});
