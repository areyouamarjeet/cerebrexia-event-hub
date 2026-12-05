import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Faq } from "../components/site/Home";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | Cerebrexia'26" },
      { name: "description", content: "FAQ — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "FAQ | Cerebrexia'26" },
      { property: "og:description", content: "FAQ — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Faq />
    </SiteLayout>
  ),
});
