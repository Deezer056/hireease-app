import type { ComponentProps, MouseEvent } from "react";
import { Link } from "react-router";
import { cn } from "../../lib/cn";

/** One primary per view: it is the only thing that should be coral. */
type Look = "primary" | "outline" | "quiet" | "danger";

const looks: Record<Look, string> = {
  primary: "bg-coral text-deep hover:bg-coral-light",
  outline: "border-[1.5px] border-current hover:bg-teal/10",
  quiet: "px-3 underline underline-offset-4 decoration-line decoration-2 hover:decoration-teal",
  danger: "bg-problem text-white hover:bg-problem-dark",
};

const unavailable = "cursor-not-allowed border-[1.5px] border-line bg-mist text-ink-soft";

function buttonClass(look: string, className?: string) {
  return cn(
    "pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5.5 text-center font-semibold",
    look,
    className,
  );
}

type ButtonProps = Omit<ComponentProps<"button">, "disabled"> & {
  look?: Look;
  /** Words shown while the action runs, such as "Saving…". Also blocks a second press. */
  busyLabel?: string | false;
  disabled?: boolean;
};

export function Button({
  look = "primary",
  type = "button",
  busyLabel,
  disabled = false,
  className,
  children,
  onClick,
  ...rest
}: ButtonProps) {
  const blocked = disabled || Boolean(busyLabel);

  // aria-disabled keeps the button focusable, so keyboard users are not thrown back to the top of the page.
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (blocked) event.preventDefault();
    else onClick?.(event);
  }

  return (
    <button
      {...rest}
      type={type}
      aria-disabled={blocked || undefined}
      aria-busy={busyLabel ? true : undefined}
      onClick={handleClick}
      className={buttonClass(
        disabled ? unavailable : cn(looks[look], busyLabel && "cursor-progress"),
        className,
      )}
    >
      {busyLabel || children}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { look?: Look; className?: string };

export function ButtonLink({ look = "primary", className, ...rest }: ButtonLinkProps) {
  return <Link {...rest} className={buttonClass(looks[look], className)} />;
}
