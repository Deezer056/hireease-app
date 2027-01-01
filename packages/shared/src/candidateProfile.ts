import { z } from "zod";

export const visibilitySchema = z.enum(["private", "open"]);
export type Visibility = z.infer<typeof visibilitySchema>;

const year = z
  .number("Add a year, such as 2021.")
  .int("Add a year, such as 2021.")
  .min(1950, "Add a year after 1950.")
  .max(2100, "Check this year.");

/** One job or one course. `to` is null while it is still going on. */
export const historyEntrySchema = z
  .object({
    id: z.string().min(1),
    title: z.string().trim().min(1, "Fill this in.").max(120, "Use 120 characters or fewer."),
    place: z.string().trim().min(1, "Fill this in.").max(120, "Use 120 characters or fewer."),
    from: year,
    to: year.nullable(),
    details: z.string().trim().max(1000, "Use 1,000 characters or fewer."),
  })
  .refine((entry) => entry.to === null || entry.to >= entry.from, {
    path: ["to"],
    message: "This is before the start year.",
  });
export type HistoryEntry = z.infer<typeof historyEntrySchema>;

export const candidateProfileSchema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(120, "Use 120 characters or fewer."),
  title: z.string().trim().max(120, "Use 120 characters or fewer."),
  city: z.string().trim().max(80, "Use 80 characters or fewer."),
  remote: z.boolean(),
  skills: z.array(z.string().trim().min(1).max(40)).max(30, "Use 30 skills or fewer."),
  experience: z.array(historyEntrySchema).max(30),
  education: z.array(historyEntrySchema).max(15),
});
export type CandidateProfile = z.infer<typeof candidateProfileSchema>;

/** What a profile still needs before recruiters can find it. */
export function missingToBeFound(profile: CandidateProfile): string[] {
  const missing: string[] = [];
  if (!profile.title.trim()) missing.push("what you do");
  if (!profile.city.trim()) missing.push("your city");
  if (profile.skills.length === 0) missing.push("at least one skill");
  return missing;
}

/** Years worked. Two jobs held at the same time count once, and breaks do not count. */
export function yearsWorked(entries: HistoryEntry[], thisYear: number): number {
  const spans = entries
    .map((entry) => [entry.from, entry.to ?? thisYear] as const)
    .sort((a, b) => a[0] - b[0]);
  let total = 0;
  let countedTo = -Infinity;
  for (const [from, to] of spans) {
    total += Math.max(0, to - Math.max(from, countedTo));
    countedTo = Math.max(countedTo, to);
  }
  return total;
}
