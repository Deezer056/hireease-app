import type { ReactNode } from "react";
import { Link } from "react-router";
import studio from "../../assets/people/studio.jpg";
import { LivePhotos } from "../../components/motion/LivePhotos";
import { cn } from "../../lib/cn";

type View = "both" | "candidate" | "recruiter";

/** Where each side sits in the photo. The picture slides to whoever is signing up. */
const views: Record<View, { slide: string; line: string }> = {
  both: { slide: "-translate-x-[49%]", line: "One platform. Both sides see why." },
  candidate: { slide: "-translate-x-[37%]", line: "See why a job fits before you apply." },
  recruiter: {
    slide: "-translate-x-[61%]",
    line: "See who fits, and why.",
  },
};

export function AuthLayout({ view, children }: { view: View; children: ReactNode }) {
  const { slide, line } = views[view];
  return (
    <div className="min-h-dvh desk:grid desk:grid-cols-12">
      <div className="on-dark relative isolate h-[17rem] overflow-hidden bg-deep text-white desk:sticky desk:top-0 desk:col-span-7 desk:h-dvh">
        <img
          data-live=""
          src={studio}
          alt=""
          className={cn(
            "absolute top-0 left-1/2 w-[190vw] max-w-none transition-transform duration-[900ms] ease-in-out motion-reduce:transition-none sm:w-[135vw] desk:h-full desk:w-auto desk:min-w-[135%] desk:object-cover",
            slide,
          )}
        />
        <LivePhotos />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-deep/70 via-transparent via-45% to-deep to-95%" />
        <div className="pointer-events-none relative flex h-full flex-col justify-between px-gutter py-3 desk:py-8">
          <Link
            to="/"
            className="pointer-events-auto self-start py-2 text-heading leading-none font-bold tracking-[-0.03em]"
          >
            HireEase
          </Link>
          {/* A new line rises when the other side is chosen. */}
          <p key={line} className="max-w-[14ch] text-section text-balance max-desk:pb-2">
            <span className="hero-line">
              <span>{line}</span>
            </span>
          </p>
        </div>
      </div>
      <main className="flex justify-center desk:col-span-5 px-gutter py-10 desk:items-center desk:py-14">
        <div className="staged w-full max-w-[30rem]">{children}</div>
      </main>
    </div>
  );
}
