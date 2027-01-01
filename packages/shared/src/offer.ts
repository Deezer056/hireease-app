import { z } from "zod";

/** An offer waits until the candidate answers. An answer is final. */
export const offerStatusSchema = z.enum(["sent", "accepted", "declined"]);
export type OfferStatus = z.infer<typeof offerStatusSchema>;

export const offerAnswerSchema = offerStatusSchema.exclude(["sent"]);
export type OfferAnswer = z.infer<typeof offerAnswerSchema>;
