import { useRef, useState, type FormEvent } from "react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/Field";
import { CloseIcon } from "../ui/icons";
import { addSkills } from "./addSkills";

type SkillsEditorProps = {
  skills: string[];
  onChange: (skills: string[]) => void;
  /** Names the list for screen readers. */
  listLabel: string;
  empty: string;
  /** A problem with the list itself, such as none being added. */
  problem?: string;
};

export function SkillsEditor({ skills, onChange, listLabel, empty, problem }: SkillsEditorProps) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);

  function add(event: FormEvent) {
    event.preventDefault();
    const result = addSkills(skills, text);
    setError(result.error);
    if (result.error) return;
    onChange(result.skills);
    setText("");
    input.current?.focus();
  }

  return (
    <div>
      <form onSubmit={add} className="grid items-end gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto]">
        <TextField
          ref={input}
          label="Add a skill"
          hint="One at a time, or several with commas between them."
          required
          autoComplete="off"
          enterKeyHint="done"
          value={text}
          error={error ?? problem}
          onChange={(event) => {
            setText(event.target.value);
            setError(undefined);
          }}
        />
        <Button type="submit" look="outline" className={(error ?? problem) && "sm:mb-7.5"}>
          Add
        </Button>
      </form>
      {skills.length > 0 ? (
        <ul aria-label={listLabel} className="mt-4 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li key={skill} className="max-w-full">
              <button
                type="button"
                aria-label={`Remove ${skill}`}
                onClick={() => {
                  onChange(skills.filter((other) => other !== skill));
                  input.current?.focus({ preventScroll: true });
                }}
                className="flex min-h-11 max-w-full items-center gap-2 rounded-control bg-mist pr-2.5 pl-3.5 text-left font-semibold hover:bg-line"
              >
                <span className="min-w-0 wrap-anywhere">{skill}</span>
                <CloseIcon className="size-4.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-ink-soft">{empty}</p>
      )}
    </div>
  );
}
