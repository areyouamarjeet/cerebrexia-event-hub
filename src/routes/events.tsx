import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Cases } from "../components/site/Home";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — Choose Your Case | Cerebrexia'26" },
      { name: "description", content: "Events — Choose Your Case — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Events — Choose Your Case | Cerebrexia'26" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Cases />
    </SiteLayout>
  ),
});
