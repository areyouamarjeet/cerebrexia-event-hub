import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Pronites } from "../components/site/Home";

export const Route = createFileRoute("/pronites")({
  head: () => ({
    meta: [
      { title: "Pronites | Cerebrexia'27" },
      { name: "description", content: "Pronites — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:title", content: "Pronites | Cerebrexia'27" },
      { property: "og:description", content: "Pronites — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://www.cerebrexiaigims.com/assets/bands-BHGXiM__.webp" },
      { name: "twitter:image", content: "https://www.cerebrexiaigims.com/assets/bands-BHGXiM__.webp" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Pronites />
    </SiteLayout>
  ),
});
