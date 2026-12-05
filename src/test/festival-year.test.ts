import { describe, expect, it } from "vitest";
import { about, pronites } from "@/components/site/content";

describe("2027 festival schedule", () => {
  it("keeps December 18–20 while moving the festival year to 2027", () => {
    expect(about.facts.find((fact) => fact.label === "Fest Dates")?.value).toBe("December 18–20, 2027");
    expect(pronites.map((night) => night.date)).toEqual([
      "December 18, 2027",
      "December 19, 2027",
      "December 20, 2027",
    ]);
  });
});