import type { ApplicationStatus } from "@hireease/shared";

export const statusLabels: Record<ApplicationStatus, string> = {
  applied: "Applied",
  under_review: "Under review",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

/** The steps an application goes through when it goes well. */
export const stages = [
  "applied",
  "under_review",
  "interview",
  "offer",
  "hired",
] as const satisfies readonly ApplicationStatus[];

/** What the recruiter does next. `name` is the candidate's first name. */
export const recruiterNext: Record<ApplicationStatus, (name: string) => string> = {
  applied: (name) => `${name} is waiting for a first look.`,
  under_review: (name) => `Read the application, then invite ${name} to talk or say no.`,
  interview: () => "Agree a time by message. Make an offer when you are ready.",
  offer: (name) => `Waiting for an answer. Only ${name} can accept.`,
  hired: (name) => `${name} accepted your offer.`,
  rejected: () => "You chose not to continue.",
  withdrawn: (name) => `${name} withdrew this application.`,
};

/** What the candidate can expect next, in plain words. */
export const candidateNext: Record<ApplicationStatus, string> = {
  applied: "Sent. The company has not started reviewing it.",
  under_review: "The company is reading your application.",
  interview: "They want to talk to you. Agree a time by message.",
  offer: "They offered you the job. Your answer is next.",
  hired: "You accepted the offer.",
  rejected: "The company chose not to continue.",
  withdrawn: "You withdrew this application.",
};
