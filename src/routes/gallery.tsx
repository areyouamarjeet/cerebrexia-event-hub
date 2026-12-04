import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Gallery } from "../components/site/Home";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Cerebrexia'26" },
      { name: "description", content: "Gallery — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Gallery | Cerebrexia'26" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Gallery />
    </SiteLayout>
  ),
});
