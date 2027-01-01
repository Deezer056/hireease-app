import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { cn } from "../../lib/cn";
import { CloseIcon, MenuIcon } from "./icons";

export type NavItem = { label: string; to: string };

type AppHeaderProps = { items: NavItem[]; label: string; onSignOut?: () => void };

export function AppHeader({ items, label, onSignOut }: AppHeaderProps) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => setOpen(false), [pathname]);

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    setOpen(false);
    menuButton.current?.focus();
  }

  return (
    <header className="on-dark bg-deep text-white" onKeyDown={closeOnEscape}>
      <nav
        aria-label={label}
        className="flex flex-wrap items-center justify-between gap-x-8 px-gutter py-3 desk:py-4"
      >
        <Link to="/" className="py-2 text-heading leading-none font-bold tracking-[-0.03em]">
          HireEase
        </Link>
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen(!open)}
          className="pressable -mr-2 flex min-h-12 items-center gap-2 rounded-control px-2 font-semibold desk:hidden"
        >
          {open ? <CloseIcon className="size-6" /> : <MenuIcon className="size-6" />}
          Menu
        </button>
        <ul
          id={menuId}
          className={cn(
            "w-full pt-2 pb-3 desk:flex desk:w-auto desk:gap-7.5 desk:p-0",
            !open && "max-desk:hidden",
          )}
        >
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className="underline-grow inline-block py-3 aria-[current=page]:font-semibold aria-[current=page]:[--under:1] max-desk:text-lead"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          {onSignOut && (
            <li>
              <button
                type="button"
                onClick={onSignOut}
                className="underline-grow py-3 text-left max-desk:text-lead"
              >
                Sign out
              </button>
            </li>
          )}
        </ul>
      </nav>
    </header>
  );
}
