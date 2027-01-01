import { describe, expect, it } from "vitest";
import { historyEntrySchema, yearsWorked, type HistoryEntry } from "./candidateProfile.js";

const job = (from: number, to: number | null): HistoryEntry => ({
  id: `${from}`,
  title: "Developer",
  place: "Team",
  from,
  to,
  details: "",
});

describe("yearsWorked", () => {
  it.each([
    ["no jobs", [], 0],
    ["a current job", [job(2021, null)], 5],
    ["jobs that overlap, once", [job(2018, 2022), job(2020, 2023)], 5],
    ["a short job inside a long one", [job(2015, 2025), job(2017, 2018), job(2024, 2026)], 11],
    ["a break, not at all", [job(2010, 2012), job(2020, 2021)], 3],
  ])("counts %s", (_name, jobs, expected) => {
    expect(yearsWorked(jobs, 2026)).toBe(expected);
  });
});

describe("historyEntrySchema", () => {
  it("rejects an end before the start", () => {
    expect(historyEntrySchema.safeParse(job(2022, 2020)).success).toBe(false);
    expect(historyEntrySchema.safeParse(job(2022, 2022)).success).toBe(true);
  });
});
