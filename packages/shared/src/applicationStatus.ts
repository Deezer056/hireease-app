import { z } from "zod";
import type { UserRole } from "./roles.js";

export const applicationStatusSchema = z.enum([
  "applied",
  "under_review",
  "interview",
  "offer",
  "hired",
  "rejected",
  "withdrawn",
]);
export type ApplicationStatus = z.infer<typeof applicationStatusSchema>;

const nextStep: Partial<Record<ApplicationStatus, ApplicationStatus>> = {
  applied: "under_review",
  under_review: "interview",
  interview: "offer",
  offer: "hired",
};

/**
 * Who may move an application, and where to.
 * Recruiters go one step at a time or reject. Candidates can withdraw, and become
 * hired by accepting an offer, so a recruiter cannot mark someone hired alone.
 */
export function canChangeStatus(
  role: UserRole,
  from: ApplicationStatus,
  to: ApplicationStatus,
): boolean {
  const next = nextStep[from];
  if (next === undefined) return false; // hired, rejected and withdrawn are final

  if (role === "candidate") {
    return to === "withdrawn" || (from === "offer" && to === "hired");
  }
  return to === "rejected" || (to === next && to !== "hired");
}
