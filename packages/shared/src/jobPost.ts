import { z } from "zod";

export const jobStatusSchema = z.enum(["draft", "open", "closed"]);
export type JobStatus = z.infer<typeof jobStatusSchema>;

const salary = z
  .number("Use numbers only, such as 280000.")
  .int("Use a whole number.")
  .min(1, "Add an amount above zero.")
  .max(100_000_000, "Check this amount.");

/** What a draft must be. Publishing needs more: see `missingToPublish`. */
export const jobPostSchema = z.object({
  title: z.string().trim().min(1, "Add a job title.").max(120, "Use 120 characters or fewer."),
  city: z.string().trim().max(80, "Use 80 characters or fewer."),
  remote: z.boolean(),
  /** LKR a month, or null when the company would rather not say. */
  salary: salary.nullable(),
  /** Years of experience asked for, or null for none. */
  years: z
    .number("Use a number, such as 3.")
    .int("Use a whole number.")
    .min(1, "Use 1 or more, or leave it empty.")
    .max(50, "Check this number.")
    .nullable(),
  skills: z.array(z.string().trim().min(1).max(40)).max(30, "Use 30 skills or fewer."),
  description: z.string().trim().max(5000, "Use 5,000 characters or fewer."),
});
export type JobPost = z.infer<typeof jobPostSchema>;

/** What a job still needs before candidates can see it, by field. */
export function missingToPublish(job: JobPost): Partial<Record<keyof JobPost, string>> {
  const missing: Partial<Record<keyof JobPost, string>> = {};
  if (!job.title.trim()) missing.title = "Add a job title.";
  if (!job.city.trim() && !job.remote) missing.city = "Add a city, or turn on remote work.";
  if (job.skills.length === 0) missing.skills = "Add at least one skill to match people on.";
  if (!job.description.trim()) missing.description = "Describe the work in a few sentences.";
  return missing;
}

/** Everything a person is compared with, in plain words. */
export function jobAsks(job: JobPost): string[] {
  const city = job.city.trim();
  return [
    ...job.skills,
    ...(job.years ? [`${job.years} ${job.years === 1 ? "year’s" : "years’"} experience`] : []),
    ...(city ? [job.remote ? `In ${city} or remote` : `In ${city}`] : job.remote ? ["Remote"] : []),
  ];
}

/** The terms of an offer. `today` is an ISO date such as 2027-01-31. */
export const offerTermsSchema = (today: string) =>
  z.object({
    salary,
    startOn: z.iso
      .date("Choose a start date.")
      .refine((date) => date >= today, "Choose today or a later date."),
    message: z.string().trim().max(1000, "Use 1,000 characters or fewer."),
  });
export type OfferTerms = z.infer<ReturnType<typeof offerTermsSchema>>;
