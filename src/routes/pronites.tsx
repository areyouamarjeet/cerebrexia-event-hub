import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Pronites } from "../components/site/Home";
import { pronites } from "@/components/site/content";

const cover = pronites[0]?.img;
const coverUrl = cover ? new URL(cover, "https://cerebrexia-event-hub.lovable.app").href : null;

export const Route = createFileRoute("/pronites")({
  head: () => ({
    meta: [
      { title: "Pronites | Cerebrexia '27" },
      { name: "description", content: "Pronites — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:title", content: "Pronites | Cerebrexia '27" },
      { property: "og:description", content: "Pronites — Cerebrexia '27, IGIMS Patna. Dates revealing soon." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(coverUrl ? [{ property: "og:image", content: coverUrl }, { name: "twitter:image", content: coverUrl }] : []),
    ],
  }),
  component: () => (
    <SiteLayout>
      <Pronites />
    </SiteLayout>
  ),
});
