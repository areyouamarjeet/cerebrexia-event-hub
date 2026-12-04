import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Policies } from "../components/site/Home";

export const Route = createFileRoute("/policies")({
  head: () => ({
    meta: [
      { title: "Policies | Cerebrexia'26" },
      { name: "description", content: "Policies — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Policies | Cerebrexia'26" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Policies />
    </SiteLayout>
  ),
});
