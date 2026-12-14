import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Faq } from "../components/site/Home";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | Cerebrexia '27" },
      { name: "description", content: "FAQ — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:title", content: "FAQ | Cerebrexia '27" },
      { property: "og:description", content: "FAQ — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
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
