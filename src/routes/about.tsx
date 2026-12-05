import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, About } from "../components/site/Home";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Cerebrexia & IGIMS | Cerebrexia'27" },
      { name: "description", content: "About Cerebrexia & IGIMS — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:title", content: "About Cerebrexia & IGIMS | Cerebrexia'27" },
      { property: "og:description", content: "About Cerebrexia & IGIMS — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <About />
    </SiteLayout>
  ),
});
