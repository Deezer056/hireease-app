import { signInSchema, type SignInInput, type UserRole } from "@hireease/shared";
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Feedback";
import { PasswordField, TextField } from "../../components/ui/Field";
import { ApiRequestError } from "../../lib/api";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { useSubmit, type Problem } from "../../lib/useSubmit";
import { AuthLayout } from "./AuthLayout";

type SignInPageProps = {
  onSignIn: (values: SignInInput) => Promise<void>;
  onDemo: (role: UserRole) => Promise<void>;
};

function explain(error: unknown): Problem {
  const status = error instanceof ApiRequestError ? error.status : 0;
  if (status === 401) {
    return { message: "That email and password do not match. Check both and try again." };
  }
  if (status === 429) {
    return { message: "Too many tries. Wait a few minutes, then try again." };
  }
  return { message: "We could not sign you in. Check your connection and try again." };
}

export function SignInPage({ onSignIn, onDemo }: SignInPageProps) {
  const sibling = useSiblingPath();
  const form = useSubmit({ schema: signInSchema, send: onSignIn, explain });
  const [demo, setDemo] = useState<UserRole | null>(null);
  const [demoFailed, setDemoFailed] = useState(false);

  async function openDemo(role: UserRole) {
    setDemo(role);
    setDemoFailed(false);
    try {
      await onDemo(role);
    } catch {
      setDemoFailed(true);
    } finally {
      setDemo(null);
    }
  }

  return (
    <AuthLayout view="both">
      <h1 className="text-[clamp(2.566rem,4.6vw,4.624rem)] leading-none font-semibold tracking-[-0.045em]">
        Sign in
      </h1>
      <p className="mt-3">
        New here?{" "}
        <Link
          to={sibling("sign-up")}
          className="font-semibold text-teal underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>

      <form noValidate onSubmit={form.submit} className="mt-8 grid gap-5">
        {form.problem && <Notice tone="problem">{form.problem}</Notice>}
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          error={form.errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          error={form.errors.password}
        />
        <Button type="submit" busyLabel={form.busy && "Signing in…"} disabled={demo !== null}>
          Sign in
        </Button>
        {form.slow && <WakingUp />}
      </form>

      <section className="mt-10 border-t border-line pt-8">
        <h2 className="text-heading">Just looking around?</h2>
        <p className="mt-1.5 text-ink-soft">
          Open a demo account. The people and jobs in it are made up.
        </p>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {(["candidate", "recruiter"] as const).map((role) => (
            <Button
              key={role}
              look="outline"
              onClick={() => void openDemo(role)}
              busyLabel={demo === role && "Opening…"}
              disabled={form.busy || (demo !== null && demo !== role)}
            >
              Try as a {role}
            </Button>
          ))}
        </div>
        {demoFailed && (
          <div className="mt-4">
            <Notice tone="problem">The demo did not open. Try again in a minute.</Notice>
          </div>
        )}
      </section>
    </AuthLayout>
  );
}

export function WakingUp() {
  return (
    <p role="status" className="text-small text-ink-soft">
      Still working. The server may be waking up, which can take about a minute.
    </p>
  );
}
