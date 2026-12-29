import { describe, expect, it } from "vitest";
import { applicationStatusSchema, canChangeStatus } from "./applicationStatus.js";

describe("canChangeStatus", () => {
  it("lets a recruiter move one step forward, but not skip steps", () => {
    expect(canChangeStatus("recruiter", "applied", "under_review")).toBe(true);
    expect(canChangeStatus("recruiter", "applied", "offer")).toBe(false);
    expect(canChangeStatus("recruiter", "interview", "applied")).toBe(false);
  });

  it("only lets the candidate accept an offer", () => {
    expect(canChangeStatus("candidate", "offer", "hired")).toBe(true);
    expect(canChangeStatus("recruiter", "offer", "hired")).toBe(false);
  });

  it("keeps rejecting for recruiters and withdrawing for candidates", () => {
    expect(canChangeStatus("recruiter", "interview", "rejected")).toBe(true);
    expect(canChangeStatus("candidate", "interview", "rejected")).toBe(false);
    expect(canChangeStatus("candidate", "interview", "withdrawn")).toBe(true);
    expect(canChangeStatus("recruiter", "interview", "withdrawn")).toBe(false);
  });

  it("treats hired, rejected and withdrawn as final", () => {
    for (const from of ["hired", "rejected", "withdrawn"] as const) {
      for (const to of applicationStatusSchema.options) {
        expect(canChangeStatus("recruiter", from, to)).toBe(false);
        expect(canChangeStatus("candidate", from, to)).toBe(false);
      }
    }
  });
});
