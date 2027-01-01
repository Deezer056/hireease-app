import { z } from "zod";
import { userRoleSchema } from "./roles.js";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Add your email.")
  .pipe(z.email("Add a full email, such as name@example.com."));

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Add your password."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  role: userRoleSchema,
  name: z.string().trim().min(1, "Add your name.").max(120, "Use 120 characters or fewer."),
  email,
  password: z
    .string()
    .min(8, "Use at least 8 characters.")
    .max(128, "Use 128 characters or fewer."),
});
export type SignUpInput = z.infer<typeof signUpSchema>;
