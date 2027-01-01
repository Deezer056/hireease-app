import { signUpSchema, type SignUpInput, type UserRole } from "@hireease/shared";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../components/ui/Button";
import { ChoiceGroup } from "../../components/ui/ChoiceGroup";
import { Notice } from "../../components/ui/Feedback";
import { PasswordField, TextField } from "../../components/ui/Field";
import { ApiRequestError } from "../../lib/api";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { useSubmit, type Problem } from "../../lib/useSubmit";
import { AuthLayout } from "./AuthLayout";
import { WakingUp } from "./SignInPage";

type SignUpPageProps = {
  startAs?: UserRole;
  onSignUp: (values: SignUpInput) => Promise<void>;
};

function explain(error: unknown): Problem {
  if (error instanceof ApiRequestError && error.status === 409) {
    return { field: "email", message: "This email already has an account. Sign in instead." };
  }
  return { message: "Your account was not created. Check your connection and try again." };
}

const next: Record<UserRole, string> = {
  candidate: "Your profile starts private. Recruiters find you only if you choose Open to Work.",
  recruiter: "Next you will add your company, then post your first job.",
};

export function SignUpPage({ startAs = "candidate", onSignUp }: SignUpPageProps) {
  const sibling = useSiblingPath();
  const [role, setRole] = useState<UserRole>(startAs);
  const form = useSubmit({ schema: signUpSchema, send: onSignUp, explain });

  return (
    <AuthLayout view={role}>
      <h1 className="text-[clamp(2.566rem,4.6vw,4.624rem)] leading-none font-semibold tracking-[-0.045em]">
        Create an account
      </h1>
      <p className="mt-3">
        Already have one?{" "}
        <Link
          to={sibling("sign-in")}
          className="font-semibold text-teal underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>

      <form noValidate onSubmit={form.submit} className="mt-8 grid gap-5">
        {form.problem && <Notice tone="problem">{form.problem}</Notice>}
        <ChoiceGroup
          legend="What brings you here?"
          name="role"
          value={role}
          onChange={setRole}
          options={[
            { value: "candidate", label: "I want a job" },
            { value: "recruiter", label: "I am hiring" },
          ]}
        />
        <TextField
          label="Full name"
          name="name"
          autoComplete="name"
          required
          error={form.errors.name}
        />
        <TextField
          label={role === "recruiter" ? "Work email" : "Email"}
          name="email"
          type="email"
          autoComplete="email"
          required
          error={form.errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          required
          error={form.errors.password}
        />
        <Button type="submit" busyLabel={form.busy && "Creating your account…"}>
          Create account
        </Button>
        {form.slow ? <WakingUp /> : <p className="text-small text-ink-soft">{next[role]}</p>}
      </form>
    </AuthLayout>
  );
}
