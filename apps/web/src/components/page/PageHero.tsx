import { useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import { initials } from "../../lib/initials";
import { LivePhotos } from "../motion/LivePhotos";
import { useSmoothScroll } from "../motion/smoothScroll";
import { useScrollProgress } from "../motion/useScrollProgress";

type PageHeroProps = {
  children: ReactNode;
  className?: string;
  /** Where its top is when it has finished leaving, as a share of the window height. */
  to?: number;
};

/** The opening of every screen: deep, with live photos and one giant line, like the landing page. */
export function PageHero({ children, className, to = -0.85 }: PageHeroProps) {
  useSmoothScroll();
  const ref = useScrollProgress<HTMLElement>({ from: 0, to });
  return (
    <section
      ref={ref}
      className={cn(
        "page-hero on-dark relative isolate overflow-hidden bg-deep px-gutter pt-6 pb-8 text-white desk:pt-8 desk:pb-10",
        className,
      )}
    >
      <LivePhotos className="-z-10" />
      {children}
    </section>
  );
}

type HeroTitleProps = {
  as?: "h1" | "h2" | "p";
  /** Stacked on a phone, one line on a laptop. */
  lines: string[];
  /** For words that change while someone works, such as the next person in a list. */
  quick?: boolean;
  className?: string;
  ref?: Ref<HTMLHeadingElement>;
};

/** Words as large as the screen allows. Very long ones wrap at a calmer size. */
export function HeroTitle({ as: Tag = "h1", lines, quick, className, ref }: HeroTitleProps) {
  const all = lines.join(" ");
  const long = all.length > 26;
  const heading = Tag !== "p";
  const size = {
    "--all": Math.max(8, all.length),
    "--longest": Math.max(7, ...lines.map((line) => line.length)),
    "--rise": quick ? "420ms" : undefined,
  } as CSSProperties;
  return (
    <Tag
      ref={ref}
      tabIndex={ref ? -1 : undefined}
      aria-label={heading ? all : undefined}
      style={size}
      className={cn("page-title relative outline-none", long && "page-title-long", className)}
    >
      {(long ? [all] : lines).map((line, i) => (
        <span
          key={i}
          aria-hidden={heading || undefined}
          className="hero-line"
          style={{ "--beat": quick ? "0ms" : `${120 + i * 110}ms` } as CSSProperties}
        >
          <span>{line}</span>{" "}
        </span>
      ))}
    </Tag>
  );
}

type HeroPhotoProps = {
  /** Missing photos show these initials. */
  name?: string;
  src: string | null;
  alt?: string;
  className?: string;
};

export function HeroPhoto({ name = "", src, alt = "", className }: HeroPhotoProps) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "@container grid place-items-center overflow-hidden rounded-control bg-teal",
          className,
        )}
      >
        <span className="text-[38cqw] leading-none font-semibold tracking-[-0.05em]">
          {initials(name)}
        </span>
      </div>
    );
  }
  return (
    <img
      data-live=""
      src={src}
      alt={alt}
      onError={() => setFailed(src)}
      className={cn("w-full rounded-control object-cover", className)}
    />
  );
}

type PhotoHeroProps = {
  /** The line above the giant words: what this screen is, and its button. */
  top: ReactNode;
  title: ReactNode;
  photo: string;
  /** Which part of the photo to keep, such as "object-[50%_40%]". */
  focus?: string;
  children: ReactNode;
};

/** An opening with one wide photo, for screens that are not about one person. */
export function PhotoHero({ top, title, photo, focus, children }: PhotoHeroProps) {
  return (
    <PageHero>
      {top}
      <div className="mt-[clamp(1.5rem,3.5vw,3.5rem)]">{title}</div>
      <div className="grid-12 mt-6 items-end gap-y-8 desk:mt-9 [@media(max-height:46rem)]:items-start">
        <div className="col-span-full min-w-0 desk:col-span-4">{children}</div>
        <HeroPhoto
          src={photo}
          className={cn(
            "hero-drift col-span-full aspect-[16/9] desk:col-span-8 desk:aspect-auto desk:h-[clamp(13rem,42svh,30rem)]",
            focus,
          )}
        />
      </div>
    </PageHero>
  );
}

/** Holds the shape of the opening while a screen loads. */
export function HeroLoading({ title }: { title: string }) {
  return (
    <section className="flex min-h-[46svh] flex-col bg-deep px-gutter pt-6 pb-8 text-white desk:pt-8">
      <h1 className="text-heading">{title}</h1>
      <div
        aria-hidden="true"
        className="mt-auto h-[clamp(3rem,10vw,9rem)] w-3/5 animate-pulse rounded-control bg-deep-raised motion-reduce:animate-none"
      />
    </section>
  );
}
