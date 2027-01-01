import { z } from "zod";

const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

export const companySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Add your company’s name.")
    .max(120, "Use 120 characters or fewer."),
  /** Empty, or a full address. People rarely type the https:// part. */
  website: z
    .string()
    .trim()
    .max(200, "Use 200 characters or fewer.")
    .transform((typed) => (typed && !/^[a-z]+:/i.test(typed) ? `https://${typed}` : typed))
    .refine(
      (address) => address === "" || webAddress.safeParse(address).success,
      "Use a web address, such as example.com.",
    ),
  description: z.string().trim().max(3000, "Use 3,000 characters or fewer."),
});
export type Company = z.infer<typeof companySchema>;
