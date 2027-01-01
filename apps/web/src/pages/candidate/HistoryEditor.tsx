import { historyEntrySchema, type HistoryEntry } from "@hireease/shared";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Button } from "../../components/ui/Button";
import { TextAreaField, TextField } from "../../components/ui/Field";
import { fieldErrors, focusFirstError, type FieldErrors } from "../../lib/useSubmit";

export type HistoryWords = {
  /** "job" or "course" */
  one: string;
  title: string;
  place: string;
  ongoing: string;
  details: string;
  empty: string;
};

type HistoryEditorProps = {
  words: HistoryWords;
  entries: HistoryEntry[];
  onChange: (entries: HistoryEntry[]) => void;
};

const newestFirst = (a: HistoryEntry, b: HistoryEntry) =>
  (b.to ?? Infinity) - (a.to ?? Infinity) || b.from - a.from;

/** A list of jobs or courses. One is open for editing at a time, in its place in the list. */
export function HistoryEditor({ words, entries, onChange }: HistoryEditorProps) {
  const [editing, setEditing] = useState<string | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);

  function finish(entry: HistoryEntry | null) {
    if (entry) {
      const others = entries.filter((other) => other.id !== entry.id);
      onChange([...others, entry].sort(newestFirst));
    }
    flushSync(() => setEditing(null));
    addButton.current?.focus();
  }

  return (
    <div>
      {entries.length === 0 && editing === null && <p className="text-ink-soft">{words.empty}</p>}
      {entries.length > 0 && (
        <ul className="border-b border-line">
          {entries.map((entry) => (
            <li key={entry.id} className="border-t border-line py-5">
              {editing === entry.id ? (
                <EntryForm words={words} entry={entry} onDone={finish} />
              ) : (
                <div className="flex flex-wrap justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <h3 className="font-semibold">{entry.title}</h3>
                    <p className="text-ink-soft">
                      {entry.place}, {entry.from} to {entry.to ?? "now"}
                    </p>
                    {entry.details && <p className="mt-2 whitespace-pre-line">{entry.details}</p>}
                  </div>
                  <div className="flex gap-2.5 self-start">
                    <Button
                      look="outline"
                      aria-label={`Edit ${entry.title}`}
                      onClick={() => setEditing(entry.id)}
                    >
                      Edit
                    </Button>
                    <Button
                      look="outline"
                      aria-label={`Remove ${entry.title}`}
                      onClick={() => {
                        onChange(entries.filter((other) => other.id !== entry.id));
                        addButton.current?.focus({ preventScroll: true });
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {editing === "new" ? (
        <div className="pt-5">
          <EntryForm words={words} entry={null} onDone={finish} />
        </div>
      ) : (
        <Button
          ref={addButton}
          look="outline"
          className="mt-5"
          disabled={editing !== null}
          onClick={() => setEditing("new")}
        >
          Add a {words.one}
        </Button>
      )}
    </div>
  );
}

type EntryFormProps = {
  words: HistoryWords;
  entry: HistoryEntry | null;
  onDone: (entry: HistoryEntry | null) => void;
};

function EntryForm({ words, entry, onDone }: EntryFormProps) {
  const [ongoing, setOngoing] = useState(entry ? entry.to === null : false);
  const [errors, setErrors] = useState<FieldErrors>({});

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const year = (name: string) => Number(data.get(name)) || Number.NaN;
    const parsed = historyEntrySchema.safeParse({
      id: entry?.id ?? crypto.randomUUID(),
      title: data.get("title"),
      place: data.get("place"),
      from: year("from"),
      to: ongoing ? null : year("to"),
      details: data.get("details"),
    });
    if (parsed.success) return onDone(parsed.data);
    flushSync(() => setErrors(fieldErrors(parsed.error)));
    focusFirstError(form);
  }

  return (
    <form
      noValidate
      onSubmit={save}
      onKeyDown={(event) => event.key === "Escape" && onDone(null)}
      className="grid gap-5"
    >
      <TextField
        autoFocus
        label={words.title}
        name="title"
        required
        defaultValue={entry?.title}
        error={errors.title}
      />
      <TextField
        label={words.place}
        name="place"
        required
        defaultValue={entry?.place}
        error={errors.place}
      />
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <TextField
          label="Start year"
          name="from"
          inputMode="numeric"
          maxLength={4}
          required
          defaultValue={entry?.from}
          error={errors.from}
        />
        {!ongoing && (
          <TextField
            label="End year"
            name="to"
            inputMode="numeric"
            maxLength={4}
            required
            defaultValue={entry?.to ?? undefined}
            error={errors.to}
          />
        )}
      </div>
      <label className="flex min-h-11 items-center gap-3 self-start">
        <input
          type="checkbox"
          checked={ongoing}
          onChange={(event) => setOngoing(event.target.checked)}
          className="size-5"
        />
        {words.ongoing}
      </label>
      <TextAreaField
        label={words.details}
        name="details"
        rows={3}
        defaultValue={entry?.details}
        error={errors.details}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit">{entry ? "Update" : `Add this ${words.one}`}</Button>
        <Button look="outline" onClick={() => onDone(null)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
