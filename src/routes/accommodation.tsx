import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Accommodation } from "../components/site/Home";

export const Route = createFileRoute("/accommodation")({
  head: () => ({
    meta: [
      { title: "Accommodation | Cerebrexia'26" },
      { name: "description", content: "Accommodation — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Accommodation | Cerebrexia'26" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Accommodation />
    </SiteLayout>
  ),
});
