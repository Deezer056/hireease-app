import { z } from "zod";

/** Every API error has this shape, so the web app can handle them all the same way. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
