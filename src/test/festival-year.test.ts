import { describe, expect, it } from "vitest";
import { about, pronites } from "@/components/site/content";

describe("festival schedule", () => {
  it("shows dates as revealing soon", () => {
    expect(about.facts.find((fact) => fact.label === "Fest Dates")?.value).toBe("Revealing soon");
    expect(pronites.map((night) => night.date)).toEqual(["Revealing soon", "Revealing soon", "Revealing soon"]);
  });
});
