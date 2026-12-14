import { useEffect, useRef } from "react";
import posterAsset from "@/assets/videos/cerebrexia-hero-poster.jpg.asset.json";
import bgVideo from "@/assets/videos/brain-city-loop.mp4.asset.json";

/** Site-wide looping video backdrop, slowed further at runtime; reduced-motion visitors see a still frame. */
export function VideoBackground() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    v.playbackRate = 0.75;
    void v.play().catch(() => {});
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <video ref={ref} src={bgVideo.url} poster={posterAsset.url} aria-hidden="true" muted autoPlay loop playsInline preload="metadata" className="h-full w-full object-cover opacity-45" />
      <div className="absolute inset-0 bg-background/55" />
    </div>
  );
}
