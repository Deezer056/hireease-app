import { z } from "zod";

export const userRoleSchema = z.enum(["candidate", "recruiter"]);
export type UserRole = z.infer<typeof userRoleSchema>;
