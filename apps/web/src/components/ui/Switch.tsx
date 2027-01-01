import { cn } from "../../lib/cn";

type SwitchProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex min-h-12 items-center gap-3 text-left font-semibold"
    >
      <span
        className={cn(
          "w-11 shrink-0 rounded-full p-0.75 transition-colors duration-[180ms]",
          checked ? "bg-teal" : "bg-off",
        )}
      >
        <span
          className={cn(
            "block h-5 w-5 rounded-full bg-white transition-[translate,width] duration-[180ms] group-active:w-6 ease-out motion-reduce:transition-none",
            checked && "translate-x-4.5 group-active:translate-x-3.5",
          )}
        />
      </span>
      {label}
    </button>
  );
}
