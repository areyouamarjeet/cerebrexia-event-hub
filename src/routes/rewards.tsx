import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Home";
import { RewardsPage } from "@/components/neurons/NeuronPages";
import { rewardsQuery } from "@/components/neurons/shared";
const fallback = (text: string) => <SiteLayout><p className="px-5 py-24 text-center text-muted-foreground">{text}</p></SiteLayout>;
export const Route = createFileRoute("/rewards")({
  loader: ({ context }) => context.queryClient.ensureQueryData(rewardsQuery),
  head: () => ({ meta: [
    { title: "Neurons Rewards | Cerebrexia '27" },
    { name: "description", content: "Earn Neurons at Cerebrexia '27: how to earn, tiers, the rewards catalogue and rules." },
    { property: "og:title", content: "Neurons Rewards | Cerebrexia '27" },
    { property: "og:description", content: "Earn Neurons at Cerebrexia '27: how to earn, tiers, the rewards catalogue and rules." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Page,
  errorComponent: () => fallback("This page could not load. Please try again."),
  notFoundComponent: () => fallback("Not found."),
});
function Page() { return <SiteLayout><RewardsPage /></SiteLayout>; }
