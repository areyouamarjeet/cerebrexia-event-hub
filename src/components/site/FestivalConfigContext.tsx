import { createContext, useContext, useMemo, type ReactNode } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getFestivalConfig } from "@/lib/festival-config.functions";
import type { FestivalConfig } from "@/lib/festival-config";
import { legacyImage } from "./legacy-images";
export const festivalConfigQuery = queryOptions({ queryKey: ["festival-config"], queryFn: () => getFestivalConfig(), staleTime: 15000 });
const Context = createContext<FestivalConfig | null>(null);
export function FestivalConfigProvider({ children }: { children: ReactNode }) { const { data } = useSuspenseQuery(festivalConfigQuery); const displayed = useMemo(() => ({ ...data, events: data.events.map(event => ({ ...event, img: legacyImage(event.img) })) }), [data]); return <Context.Provider value={displayed}>{children}</Context.Provider>; }
export function useFestivalConfig() { const config = useContext(Context); if (!config) throw new Error("Festival configuration missing"); return config; }
