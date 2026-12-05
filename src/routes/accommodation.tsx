import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Accommodation } from "../components/site/Home";

export const Route = createFileRoute("/accommodation")({
  head: () => ({
    meta: [
      { title: "Accommodation | Cerebrexia'27" },
      { name: "description", content: "Accommodation — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:title", content: "Accommodation | Cerebrexia'27" },
      { property: "og:description", content: "Accommodation — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Accommodation />
    </SiteLayout>
  ),
});
