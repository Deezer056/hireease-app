import type { ReactNode } from "react";
import { HeroPhoto, HeroTitle, PageHero } from "../page/PageHero";
import { SearchBar } from "../ui/SearchBar";
import { SaidSentence } from "./SaidSentence";

type SearchHeroProps = {
  /** The name of the screen. */
  heading: string;
  /** The giant line before anything is searched for. */
  title: string[];
  label: string;
  placeholder: string;
  buttonLabel: string;
  examples: string[];
  photo: string;
  text: string;
  heard: string[];
  busy: boolean;
  onSearch: (text: string) => void;
  /** Under the search bar once something was searched for. */
  summary?: ReactNode;
  /** Beside the search bar once something was searched for. */
  found?: ReactNode;
};

/** Opens a search. The giant line asks for a sentence, then becomes the sentence. */
export function SearchHero(props: SearchHeroProps) {
  const { heading, title, label, placeholder, buttonLabel, examples, photo } = props;
  const { text, heard, busy, onSearch, summary, found } = props;
  const bar = (
    <SearchBar
      key={text}
      label={label}
      placeholder={placeholder}
      buttonLabel={buttonLabel}
      defaultValue={text}
      busyLabel={busy && "Searching…"}
      onSearch={onSearch}
    />
  );

  return (
    <PageHero>
      <h1 className="text-heading">{heading}</h1>
      {text ? (
        <>
          <div className="mt-[clamp(1.25rem,3vw,3rem)]">
            <SaidSentence key={`${text} ${heard.join()}`} text={text} heard={heard} />
          </div>
          <div className="grid-12 mt-7 gap-y-8 desk:mt-10">
            <div className="col-span-full min-w-0 desk:col-span-5">
              {bar}
              <div role="status" className="mt-5">
                {summary}
              </div>
            </div>
            <div className="col-span-full min-w-0 desk:col-span-7">
              {found ?? (
                <HeroPhoto
                  src={photo}
                  className="hero-drift aspect-[16/9] object-[50%_45%] desk:aspect-auto desk:h-[clamp(12rem,34svh,26rem)]"
                />
              )}
            </div>
          </div>
        </>
      ) : (
        <>
          <HeroTitle as="h2" lines={title} className="mt-[clamp(1.5rem,3.5vw,3.5rem)]" />
          <div className="grid-12 mt-6 items-end gap-y-8 desk:mt-9">
            <div className="col-span-full min-w-0 desk:col-span-7">
              {bar}
              <p className="mt-6 font-semibold">Or try one of these</p>
              <ul className="mt-2 border-b border-white/25">
                {examples.map((example) => (
                  <li key={example} className="border-t border-white/25">
                    <button
                      type="button"
                      onClick={() => onSearch(example)}
                      className="person-row w-full py-3 text-left text-lead transition-[padding] hover:pl-3"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <HeroPhoto
              src={photo}
              className="hero-drift col-span-full aspect-[16/9] object-[50%_45%] desk:col-span-5 desk:aspect-auto desk:h-[clamp(14rem,44svh,32rem)]"
            />
          </div>
        </>
      )}
    </PageHero>
  );
}
