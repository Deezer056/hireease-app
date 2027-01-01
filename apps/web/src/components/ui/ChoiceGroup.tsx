import { useId } from "react";
import { cn } from "../../lib/cn";

type ChoiceGroupProps<T extends string> = {
  legend: string;
  name: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
  hideLegend?: boolean;
};

/** Pick one of a few, with room to explain each. */
export function ChoiceGroup<T extends string>(props: ChoiceGroupProps<T>) {
  const { legend, name, value, options, onChange, hideLegend } = props;
  const id = useId();
  return (
    <fieldset>
      <legend className={hideLegend ? "sr-only" : "mb-1.5 font-semibold"}>{legend}</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((option) => {
          const checked = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-12 cursor-pointer gap-3 rounded-control border-[1.5px] px-3.5 py-3 transition-colors duration-[160ms]",
                "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-focus",
                checked ? "border-teal bg-mist" : "border-ink-soft bg-white hover:bg-mist/50",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                aria-describedby={option.hint && `${id}-${option.value}`}
                aria-labelledby={`${id}-${option.value}-label`}
                className="mt-0.75 size-5 shrink-0 outline-none"
              />
              <span>
                <span id={`${id}-${option.value}-label`} className="block font-semibold">
                  {option.label}
                </span>
                {option.hint && (
                  <span
                    id={`${id}-${option.value}`}
                    className="mt-0.5 block text-small text-ink-soft"
                  >
                    {option.hint}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
