import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Accommodation } from "../components/site/Home";

export const Route = createFileRoute("/accommodation")({
  head: () => ({
    meta: [
      { title: "Accommodation | Cerebrexia '27" },
      { name: "description", content: "Book boys hostel rooms or girls lodgings at IGIMS Patna for festival days (dates revealing soon). ₹150 per selected day; paid Basic Registration required." },
      { property: "og:title", content: "Accommodation | Cerebrexia '27" },
      { property: "og:description", content: "Cerebrexia '27 campus accommodation: ₹150 per selected day, festival days (dates revealing soon)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <SiteLayout>
      <Accommodation />
    </SiteLayout>
  ),
});
