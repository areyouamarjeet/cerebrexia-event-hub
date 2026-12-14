import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Gallery } from "../components/site/Home";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Cerebrexia '27" },
      { name: "description", content: "Gallery — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:title", content: "Gallery | Cerebrexia '27" },
      { property: "og:description", content: "Gallery — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Gallery />
    </SiteLayout>
  ),
});
