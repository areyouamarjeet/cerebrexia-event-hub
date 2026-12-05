import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Contact } from "../components/site/Home";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Cerebrexia'27" },
      { name: "description", content: "Contact — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:title", content: "Contact | Cerebrexia'27" },
      { property: "og:description", content: "Contact — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Contact />
    </SiteLayout>
  ),
});
