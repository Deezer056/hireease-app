import { useState } from "react";
import { useParams } from "react-router";
import { JobLoading, JobPage } from "../candidate/JobPage";
import { OfferLoading, OfferPage } from "../candidate/OfferPage";
import { CompanyFormPage } from "../company/CompanyFormPage";
import { CompanyLoading, CompanyPage } from "../company/CompanyPage";
import { DidNotLoad, offline, pretend } from "./pretend";
import {
  findApplication,
  findCompany,
  findJob,
  longCompanyDetails,
  longJob,
  longOffer,
  offer as sampleOffer,
  sampleLogo,
  travelCompany,
} from "./detailSamples";

export function JobPreview({ show }: { show: string }) {
  const { id } = useParams();
  const sample = findJob(id);
  const [application, setApplication] = useState(() => findApplication(sample.id));
  if (show === "loading") return <JobLoading />;
  if (show === "did not load") return <DidNotLoad title="This job did not load" />;
  const job = show === "long names" ? longJob(sample) : sample;
  return (
    <JobPage
      key={sample.id}
      job={{ ...job, open: show !== "closed" }}
      application={application}
      profileNeeds={show === "empty profile" ? ["what you do", "your city"] : []}
      onApply={async () => {
        await pretend(show, { "apply fails": offline });
        setApplication({
          ...findApplication("aj4")!,
          jobId: sample.id,
          changedOn: "2026-12-31",
        });
      }}
    />
  );
}

export function OfferPreview({ show }: { show: string }) {
  const [offer, setOffer] = useState(() => {
    const start = show === "long names" ? longOffer : sampleOffer;
    if (show === "accepted" || show === "declined") return { ...start, status: show } as const;
    if (show === "no message") return { ...start, terms: { ...start.terms, message: "" } };
    return start;
  });
  if (show === "loading") return <OfferLoading />;
  if (show === "did not load") return <DidNotLoad title="Your offer did not load" />;
  return (
    <OfferPage
      offer={offer}
      onAnswer={async (status) => {
        await pretend(show, { "answer fails": offline });
        setOffer((current) => ({ ...current, status }));
      }}
    />
  );
}

export function CompanyPreview({ show }: { show: string }) {
  const { id } = useParams();
  if (show === "loading") return <CompanyLoading title="Company" />;
  if (show === "did not load") return <DidNotLoad title="This company did not load" />;
  const found = findCompany(id);
  if (show === "no open jobs") return <CompanyPage {...found} jobs={[]} />;
  if (show === "signed out")
    return <CompanyPage {...found} jobs={found.jobs.map((job) => ({ ...job, fit: null }))} />;
  if (show === "long names")
    return <CompanyPage {...found} company={longCompanyDetails} logo={null} />;
  return <CompanyPage {...found} />;
}

export function CompanyFormPreview({ show }: { show: string }) {
  const [company, setCompany] = useState(
    show === "new account" ? null : show === "long names" ? longCompanyDetails : travelCompany,
  );
  const [logo, setLogo] = useState<string | null>(show === "usual" ? sampleLogo : null);
  if (show === "loading") return <CompanyLoading title="Your company" />;
  if (show === "did not load") return <DidNotLoad title="Your company did not load" />;
  const send = () => pretend(show, { "save fails": offline });
  return (
    <CompanyFormPage
      company={company}
      logo={logo}
      actions={{
        save: (next) => send().then(() => setCompany({ ...next, id: travelCompany.id })),
        uploadLogo: (file) => send().then(() => setLogo(URL.createObjectURL(file))),
        removeLogo: () => send().then(() => setLogo(null)),
      }}
    />
  );
}
