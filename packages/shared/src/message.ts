import { z } from "zod";

/** One message between the two people in a conversation. */
export const messageTextSchema = z
  .string()
  .trim()
  .min(1, "Write a message first.")
  .max(2000, "Use 2,000 characters or fewer.");

/** The first message to someone found by searching. Every conversation is about one job. */
export const firstMessageSchema = z.object({
  jobId: z.string().min(1, "Choose a job."),
  text: messageTextSchema,
});
export type FirstMessage = z.infer<typeof firstMessageSchema>;

/** Words typed into a search. */
export const searchTextSchema = z.string().trim().min(1).max(300);
