import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { AlertIcon, ChevronIcon } from "./icons";

type Shared = {
  label: string;
  hint?: string;
  /** What went wrong and how to fix it. */
  error?: string;
};

const control =
  "min-h-12 w-full rounded-control border-[1.5px] border-ink-soft bg-white transition-[border-color,box-shadow] duration-[160ms] focus:border-teal px-3.5 text-body text-ink aria-invalid:border-problem disabled:cursor-not-allowed disabled:border-line disabled:bg-mist";

type Wiring = { id: string; "aria-describedby"?: string; "aria-invalid"?: true };

function FieldShell({
  label,
  hint,
  error,
  optional,
  children,
}: Shared & { optional: boolean; children: (wiring: Wiring) => ReactNode }) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label} {optional && <span className="font-normal text-ink-soft">(optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-small text-ink-soft">
          {hint}
        </p>
      )}
      {children({
        id,
        "aria-describedby": described || undefined,
        "aria-invalid": error ? true : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="flex gap-2 text-small font-semibold text-problem">
          <AlertIcon className="mt-px size-5" />
          {error}
        </p>
      )}
    </div>
  );
}

type Own<T> = Shared & Omit<T, "id" | "className">;

/** Fields are optional unless `required` is set, and optional ones say so. */
export function TextField({ label, hint, error, ...rest }: Own<ComponentProps<"input">>) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={!rest.required}>
      {(wiring) => <input {...rest} {...wiring} className={control} />}
    </FieldShell>
  );
}

export function PasswordField({ label, hint, error, ...rest }: Own<ComponentProps<"input">>) {
  const [shown, setShown] = useState(false);
  return (
    <FieldShell label={label} hint={hint} error={error} optional={!rest.required}>
      {(wiring) => (
        <span className="relative block">
          <input
            {...rest}
            {...wiring}
            type={shown ? "text" : "password"}
            autoCapitalize="none"
            spellCheck={false}
            className={cn(control, "pr-20")}
          />
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 rounded-control px-4 text-small font-semibold text-teal underline-offset-4 hover:underline"
          >
            {shown ? "Hide" : "Show"}
          </button>
        </span>
      )}
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  rows = 5,
  ...rest
}: Own<ComponentProps<"textarea">>) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={!rest.required}>
      {(wiring) => (
        <textarea {...rest} {...wiring} rows={rows} className={cn(control, "resize-y py-3")} />
      )}
    </FieldShell>
  );
}

export function SelectField({
  label,
  hint,
  error,
  children,
  ...rest
}: Own<ComponentProps<"select">>) {
  return (
    <FieldShell label={label} hint={hint} error={error} optional={!rest.required}>
      {(wiring) => (
        <span className="relative block">
          <select {...rest} {...wiring} className={cn(control, "appearance-none pr-11")}>
            {children}
          </select>
          <ChevronIcon className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-ink-soft" />
        </span>
      )}
    </FieldShell>
  );
}
