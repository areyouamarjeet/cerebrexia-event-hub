import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../components/site/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cerebrexia'27 — The Crowned Diagnosis | IGIMS Patna" },
      { name: "description", content: "India's biggest medical college cultural & sports festival. 70+ events, star pronites, December 18–20, 2027 at IGIMS Patna." },
      { property: "og:title", content: "Cerebrexia'27 — The Crowned Diagnosis" },
      { property: "og:description", content: "70+ events and star pronites at IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
