import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Access } from "../components/site/Home";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Register | Cerebrexia'26" },
      { name: "description", content: "Register — Cerebrexia'26, IGIMS Patna, December 18–20, 2026." },
      { property: "og:title", content: "Register | Cerebrexia'26" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Access />
    </SiteLayout>
  ),
});
