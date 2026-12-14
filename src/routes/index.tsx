import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../components/site/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cerebrexia '27 — The Neural Awakening | IGIMS Patna" },
      { name: "description", content: "India's biggest medical college cultural & sports festival. 70+ events, star pronites at IGIMS Patna. Dates revealing soon." },
      { property: "og:title", content: "Cerebrexia '27 — The Neural Awakening" },
      { property: "og:description", content: "70+ events and star pronites at IGIMS Patna. Dates revealing soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
