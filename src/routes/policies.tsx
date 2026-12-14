import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Policies } from "../components/site/Home";

export const Route = createFileRoute("/policies")({
  head: () => ({
    meta: [
      { title: "Policies | Cerebrexia '27" },
      { name: "description", content: "Policies — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:title", content: "Policies | Cerebrexia '27" },
      { property: "og:description", content: "Policies — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Policies />
    </SiteLayout>
  ),
});
