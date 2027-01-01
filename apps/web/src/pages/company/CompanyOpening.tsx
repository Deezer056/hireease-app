import type { Company } from "@hireease/shared";
import type { ReactNode } from "react";
import studio from "../../assets/people/studio.jpg";
import { Logo } from "../../components/hiring/Logo";
import { HeroTitle, PhotoHero } from "../../components/page/PageHero";

type CompanyOpeningProps = {
  company: Company;
  logo: string | null;
  /** The heading of the form. Without it the company's name is the heading. */
  heading?: string;
  children?: ReactNode;
};

/** A website as people say it: no https:// and no slash at the end. */
const spoken = (address: string) => address.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** How a company introduces itself. The public page and the form that changes it share this. */
export function CompanyOpening({ company, logo, heading, children }: CompanyOpeningProps) {
  const name = company.name.trim() || "Company name";
  return (
    <PhotoHero
      top={
        <div className="flex items-center justify-between gap-5">
          {heading && <h1 className="text-heading">{heading}</h1>}
          <Logo name={name} src={logo} className={heading ? "size-14" : undefined} />
        </div>
      }
      title={
        <HeroTitle
          as={heading ? "p" : "h1"}
          lines={name.split(/\s+/)}
          // While it is typed the height is steady, so the form stays still.
          className={
            heading
              ? "grid min-h-[5.5rem] content-end wrap-anywhere desk:block desk:min-h-[24svh]"
              : "wrap-anywhere"
          }
        />
      }
      photo={studio}
      focus="object-[50%_55%]"
    >
      {company.website &&
        (heading ? (
          <p className="text-lead font-semibold wrap-anywhere">{spoken(company.website)}</p>
        ) : (
          <a
            href={company.website}
            target="_blank"
            rel="noreferrer nofollow"
            className="inline-block py-1 text-lead font-semibold underline underline-offset-4 wrap-anywhere"
          >
            {spoken(company.website)}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ))}
      {children}
    </PhotoHero>
  );
}
