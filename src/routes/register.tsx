import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Access } from "../components/site/Home";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register | Cerebrexia'26" },
      { name: "description", content: "Register — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Register | Cerebrexia'26" },
      { property: "og:description", content: "Register — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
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
