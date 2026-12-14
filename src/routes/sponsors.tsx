import { Link } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "../components/site/Home";
import { listSponsors } from "@/lib/sponsors.functions";
import { legacyImage } from "@/components/site/legacy-images";

const sponsorsQuery = queryOptions({ queryKey: ["sponsors"], queryFn: () => listSponsors() });

export const Route = createFileRoute("/sponsors")({
  loader: ({ context }) => context.queryClient.ensureQueryData(sponsorsQuery),
  head: () => ({
    meta: [
      { title: "Sponsors | Cerebrexia '27" },
      { name: "description", content: "The sponsors and partners powering Cerebrexia '27 at IGIMS Patna." },
      { property: "og:title", content: "Sponsors | Cerebrexia '27" },
      { property: "og:description", content: "The sponsors and partners powering Cerebrexia '27 at IGIMS Patna." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SponsorsPage,
  errorComponent: () => <SiteLayout><p className="px-5 py-24 text-center text-muted-foreground">Sponsors could not load.</p></SiteLayout>,
  notFoundComponent: () => <SiteLayout><p className="px-5 py-24 text-center text-muted-foreground">Not found.</p></SiteLayout>,
});

function SponsorsPage() {
  const { data } = useSuspenseQuery(sponsorsQuery);
  return (
    <SiteLayout>
      <section className="mx-auto max-w-6xl px-5 py-24">
        <p className="text-xs font-semibold tracking-[0.3em] text-accent uppercase">Powering the Crown</p>
        <h1 className="text-cyber mt-4 font-display text-4xl font-bold sm:text-6xl">OUR SPONSORS</h1>
        {data.length ? (
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((s) => {
              const body = (<><p className="text-[11px] tracking-[0.25em] text-primary uppercase">{s.tier}</p><img src={legacyImage(s.image_url)} alt={s.name} loading="lazy" className="mx-auto mt-5 h-40 w-full object-contain" /><h2 className="mt-5 font-display text-xl font-bold">{s.name}</h2></>);
              return s.website_url
                ? <a key={s.id} href={s.website_url} target="_blank" rel="noreferrer" className="cyber-panel block p-7 text-center transition hover:glow">{body}</a>
                : <div key={s.id} className="cyber-panel p-7 text-center">{body}</div>;
            })}
          </div>
        ) : (
          <div className="cyber-panel mt-12 p-10 text-center"><p className="font-display text-2xl text-accent">Sponsors revealing soon</p><p className="mt-3 text-muted-foreground">Interested in partnering? <Link to="/contact" className="font-semibold text-primary">Contact us</Link></p></div>
        )}
      </section>
    </SiteLayout>
  );
}
