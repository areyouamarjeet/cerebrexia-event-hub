import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/Home";
import { LeaderboardPage, leaderboardQuery } from "@/components/neurons/NeuronPages";
const fallback = (text: string) => <SiteLayout><p className="px-5 py-24 text-center text-muted-foreground">{text}</p></SiteLayout>;
export const Route = createFileRoute("/leaderboard")({
  validateSearch: (search: Record<string, unknown>): { tab?: "creators" | "colleges" } => { const tab = search["tab"]; return tab === "creators" || tab === "colleges" ? { tab } : {}; },
  loader: ({ context }) => context.queryClient.ensureQueryData(leaderboardQuery),
  head: () => ({ meta: [
    { title: "Neurons Leaderboard | Cerebrexia '27" },
    { name: "description", content: "Top members, creators and colleges by Neurons at Cerebrexia '27. The leading college wins Most Spirited College." },
    { property: "og:title", content: "Neurons Leaderboard | Cerebrexia '27" },
    { property: "og:description", content: "Top members, creators and colleges by Neurons at Cerebrexia '27. The leading college wins Most Spirited College." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Page,
  errorComponent: () => fallback("This page could not load. Please try again."),
  notFoundComponent: () => fallback("Not found."),
});
function Page() {
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <SiteLayout><LeaderboardPage tab={tab ?? "overall"} onTab={next => void navigate({ to: ".", search: next === "overall" ? {} : { tab: next }, replace: true, resetScroll: false })} /></SiteLayout>;
}
