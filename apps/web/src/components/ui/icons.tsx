import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type IconProps = { className?: string };

/** One family: 24px grid, 2.2 stroke, round ends. Always decorative; the words beside it carry the meaning. */
function icon(name: string, shape: ReactNode) {
  function Icon({ className }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("shrink-0", className ?? "size-5")}
      >
        {shape}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const SearchIcon = icon(
  "SearchIcon",
  <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </>,
);
export const CheckIcon = icon("CheckIcon", <path pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" />);
export const GapIcon = icon("GapIcon", <path pathLength={1} d="M6 12h12" />);
export const CloseIcon = icon("CloseIcon", <path d="m6 6 12 12M18 6 6 18" />);
export const MenuIcon = icon("MenuIcon", <path d="M4 7h16M4 12h16M4 17h16" />);
export const AlertIcon = icon(
  "AlertIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5M12 16.2v.1" />
  </>,
);
export const ChevronIcon = icon("ChevronIcon", <path d="m6 9.5 6 6 6-6" />);
