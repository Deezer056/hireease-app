import { useState, type FormEvent } from "react";
import { Button } from "./Button";
import { SearchIcon } from "./icons";

type SearchBarProps = {
  /** Read by screen readers, for example "Describe the person you need". */
  label: string;
  placeholder: string;
  buttonLabel: string;
  defaultValue?: string;
  busyLabel?: string | false;
  onSearch: (query: string) => void;
};

export function SearchBar({
  label,
  placeholder,
  buttonLabel,
  defaultValue = "",
  busyLabel,
  onSearch,
}: SearchBarProps) {
  const [query, setQuery] = useState(defaultValue);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!busyLabel) onSearch(query.trim());
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className="on-light flex flex-col gap-1.5 rounded-search border-[1.5px] border-ink-soft bg-white p-1.5 text-ink focus-within:border-teal focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-coral sm:flex-row"
    >
      <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
        <SearchIcon className="size-5.5 text-ink-soft" />
        <span className="sr-only">{label}</span>
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          className="min-h-12 w-full min-w-0 bg-transparent text-lead outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      <Button type="submit" busyLabel={busyLabel}>
        {buttonLabel}
      </Button>
    </form>
  );
}
