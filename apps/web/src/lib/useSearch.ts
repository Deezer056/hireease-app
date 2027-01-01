import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";

export type Found<T> = {
  /** The parts of the sentence the search understood, as they were typed. */
  heard: string[];
  /** True when the AI was away and only words were compared. */
  simple: boolean;
  results: T[];
};

type State<T> =
  { kind: "idle" } | { kind: "busy" } | { kind: "failed" } | { kind: "done"; found: Found<T> };

/** Runs a search for the words in the address, so Back, refresh and a copied link all work. */
export function useSearch<T>(search: (text: string) => Promise<Found<T>>) {
  const [params, setParams] = useSearchParams();
  const text = params.get("q")?.trim() ?? "";
  const [state, setState] = useState<State<T>>({ kind: text ? "busy" : "idle" });
  const [run, setRun] = useState(0);
  const latest = useRef(search);
  useEffect(() => {
    latest.current = search;
  });

  useEffect(() => {
    if (!text) return setState({ kind: "idle" });
    // An answer that arrives after a newer search is dropped.
    let old = false;
    setState({ kind: "busy" });
    latest
      .current(text)
      .then((found) => !old && setState({ kind: "done", found }))
      .catch(() => !old && setState({ kind: "failed" }));
    return () => {
      old = true;
    };
  }, [text, run]);

  return {
    text,
    state,
    look(next: string) {
      if (!next) return;
      if (next === text) return setRun((n) => n + 1);
      const to = new URLSearchParams(params);
      to.set("q", next.slice(0, 300));
      setParams(to);
    },
  };
}
