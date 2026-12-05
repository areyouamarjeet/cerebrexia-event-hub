import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout, Accommodation } from "../components/site/Home";

export const Route = createFileRoute("/accommodation")({
  head: () => ({
    meta: [
      { title: "Accommodation | Cerebrexia'27" },
      { name: "description", content: "Book boys hostel rooms or girls lodgings at IGIMS Patna for December 17–20, 2027. ₹150 per selected day; paid Basic Registration required." },
      { property: "og:title", content: "Accommodation | Cerebrexia'27" },
      { property: "og:description", content: "Cerebrexia '27 campus accommodation: ₹150 per selected day, December 17–20, 2027." },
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
