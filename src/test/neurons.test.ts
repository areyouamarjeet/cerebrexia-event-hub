import { describe, expect, it } from "vitest";
import { creatorTier, normalizeLink, tierProgress } from "@/lib/neurons";

describe("Neurons tiers and links", () => {
  it("places members in the right tier at each boundary", () => {
    expect(tierProgress(0).tier.name).toBe("Intern");
    expect(tierProgress(299).tier.name).toBe("Intern");
    expect(tierProgress(300).tier.name).toBe("Resident");
    expect(tierProgress(699).tier.name).toBe("Resident");
    expect(tierProgress(700).tier.name).toBe("Consultant");
    expect(tierProgress(1499).tier.name).toBe("Consultant");
    expect(tierProgress(1500).tier.name).toBe("Crowned Intellect");
    expect(tierProgress(150)).toMatchObject({ percent: 50, toNext: 150 });
    expect(tierProgress(5000)).toMatchObject({ percent: 100, next: null });
  });
  it("awards creator badges by approved posts, creator Neurons and organiser choice", () => {
    expect(creatorTier(0, 0, false)).toBeNull();
    expect(creatorTier(0, 1, false)).toBe("Creator");
    expect(creatorTier(500, 1, false)).toBe("Featured Creator");
    expect(creatorTier(1500, 1, false)).toBe("Official Creator");
    expect(creatorTier(0, 0, true)).toBe("Creator of the Year");
  });
  it("accepts only Instagram or YouTube links for creator content and strips tracking", () => {
    expect(normalizeLink("https://www.instagram.com/reel/abc/?igsh=xyz", false)).toBe("https://instagram.com/reel/abc");
    expect(normalizeLink("https://www.youtube.com/watch?v=abc123&feature=share", false)).toBe("https://youtube.com/watch?v=abc123");
    expect(normalizeLink("http://instagram.com/reel/abc", false)).toBeNull();
    expect(normalizeLink("https://evil.example/instagram.com/reel", false)).toBeNull();
    expect(normalizeLink("https://x.com/user/status/1", false)).toBeNull();
    expect(normalizeLink("https://x.com/user/status/1", true)).toBe("https://x.com/user/status/1");
  });
});
