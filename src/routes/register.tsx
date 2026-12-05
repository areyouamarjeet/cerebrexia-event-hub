import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Access } from "../components/site/Home";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register | Cerebrexia'27" },
      { name: "description", content: "Register — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:title", content: "Register | Cerebrexia'27" },
      { property: "og:description", content: "Register — Cerebrexia'27, IGIMS Patna, December 18–20, 2027." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Access />
    </SiteLayout>
  ),
});
