import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Pronites } from "../components/site/Home";

export const Route = createFileRoute("/pronites")({
  head: () => ({
    meta: [
      { title: "Pronites | Cerebrexia'26" },
      { name: "description", content: "Pronites — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Pronites | Cerebrexia'26" },
      { property: "og:description", content: "Pronites — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Pronites />
    </SiteLayout>
  ),
});
