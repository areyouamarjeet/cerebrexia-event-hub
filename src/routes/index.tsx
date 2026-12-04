import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../components/site/Home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cerebrexia'26 — The Crowned Diagnosis | IGIMS Patna" },
      { name: "description", content: "India's biggest medical college cultural & sports festival. 70+ events, star pronites, December 18–20, 2026 at IGIMS Patna." },
      { property: "og:title", content: "Cerebrexia'26 — The Crowned Diagnosis" },
      { property: "og:description", content: "70+ events and star pronites at IGIMS Patna, December 18–20, 2026." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://www.cerebrexiaigims.com/events-bg-poster.webp" },
      { name: "twitter:image", content: "https://www.cerebrexiaigims.com/events-bg-poster.webp" },
    ],
  }),
  component: Home,
});
