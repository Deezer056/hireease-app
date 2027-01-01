import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import type { z } from "zod";

export type FieldErrors = Record<string, string | undefined>;
export type Problem = { field?: string; message: string };

export function fieldErrors(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message;
  return errors;
}

export function focusFirstError(form: HTMLElement) {
  form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
}

/** After this long, say that the free server may be waking up. */
const SLOW_AFTER_MS = 5000;

/** Checks a form, sends it once, and puts each problem where the person can fix it. */
export function useSubmit<T>(options: {
  schema: z.ZodType<T>;
  send: (values: T) => Promise<void>;
  explain: (error: unknown) => Problem;
}) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const sending = useRef(false);

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;

    const show = (next: FieldErrors, message: string | null = null) => {
      flushSync(() => {
        setErrors(next);
        setProblem(message);
      });
      focusFirstError(form);
    };

    const parsed = options.schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) return show(fieldErrors(parsed.error));

    show({});
    sending.current = true;
    setBusy(true);
    try {
      await options.send(parsed.data);
    } catch (error) {
      const { field, message } = options.explain(error);
      if (field) show({ [field]: message });
      else show({}, message);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return { errors, problem, busy, slow, submit };
}
