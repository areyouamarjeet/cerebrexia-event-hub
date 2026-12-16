import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Home";
import { CreatorsPage, wallQuery } from "@/components/neurons/NeuronPages";
const fallback = (text: string) => <SiteLayout><p className="px-5 py-24 text-center text-muted-foreground">{text}</p></SiteLayout>;
export const Route = createFileRoute("/creators")({
  loader: ({ context }) => context.queryClient.ensureQueryData(wallQuery),
  head: () => ({ meta: [
    { title: "Creator Program | Cerebrexia '27" },
    { name: "description", content: "Create reels, vlogs and recaps for Cerebrexia '27, earn Neurons and creator badges, and see the Creators Wall." },
    { property: "og:title", content: "Creator Program | Cerebrexia '27" },
    { property: "og:description", content: "Create reels, vlogs and recaps for Cerebrexia '27, earn Neurons and creator badges, and see the Creators Wall." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Page,
  errorComponent: () => fallback("This page could not load. Please try again."),
  notFoundComponent: () => fallback("Not found."),
});
function Page() { return <SiteLayout><CreatorsPage /></SiteLayout>; }
