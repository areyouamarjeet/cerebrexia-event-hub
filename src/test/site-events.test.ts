import { describe, expect, it } from "vitest";

import { eventCategories, eventFilters, events } from "@/components/site/content";

// The events catalogue is copied from the festival's own published list, so the
// counts, the order and the category set are the rules worth pinning down.
describe("Events catalogue", () => {
  it("lists the 49 cases the festival publishes", () => {
    expect(events).toHaveLength(49);
  });

  it("gives every case a photo, an emoji and a known category", () => {
    for (const e of events) {
      expect(e.img).toMatch(/^https:\/\/www\.cerebrexiaigims\.com\/assets\/.+\.webp$/);
      expect(e.title.length).toBeGreaterThan(0);
      expect(e.emoji.length).toBeGreaterThan(0);
      expect(eventCategories).toContain(e.cat);
    }
  });

  it("keeps the published first and last case", () => {
    expect(events[0]?.title).toBe("Basic Life Support Workshop");
    expect(events.at(-1)?.title).toBe("Anatomical Body Painting");
  });

  it("offers every category as a filter, plus All Cases and Basic Registration (BR)", () => {
    expect([...eventFilters]).toEqual(["All Cases", "Basic Registration (BR)", ...eventCategories]);
    for (const c of eventCategories) {
      expect(events.some((e) => e.cat === c)).toBe(true);
    }
  });
});
