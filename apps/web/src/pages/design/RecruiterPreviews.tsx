import type { JobPost, JobStatus } from "@hireease/shared";
import { useState } from "react";
import { useParams } from "react-router";
import { ApplicantsLoading, ApplicantsPage } from "../recruiter/ApplicantsPage";
import { JobFormLoading, JobFormPage } from "../recruiter/JobFormPage";
import { RecruiterDashboard, RecruiterDashboardLoading } from "../recruiter/RecruiterDashboard";
import { DidNotLoad, offline, pretend } from "./pretend";
import {
  applicants,
  company,
  jobs,
  longApplicants,
  longJobs,
  toDashboard,
} from "./recruiterSamples";

const jobsFor = (show: string) => (show === "long names" ? longJobs : jobs);

export function RecruiterDashboardPreview({ show }: { show: string }) {
  if (show === "loading") return <RecruiterDashboardLoading />;
  if (show === "did not load") return <DidNotLoad title="Your jobs did not load" />;
  if (show === "new account") return <RecruiterDashboard jobs={[]} waiting={[]} />;
  const people =
    show === "long names"
      ? longApplicants
      : show === "nobody waiting"
        ? applicants.filter((person) => person.status !== "applied")
        : applicants;
  return <RecruiterDashboard {...toDashboard(jobsFor(show), people)} />;
}

export function NewJobPreview({ show }: { show: string }) {
  return <JobForm show={show} job={null} status="draft" />;
}

export function EditJobPreview({ show }: { show: string }) {
  const { id } = useParams();
  const sample = jobsFor(show).find((job) => job.id === id) ?? jobs[0]!;
  if (show === "loading") return <JobFormLoading />;
  if (show === "did not load") return <DidNotLoad title="This job did not load" />;
  return <JobForm key={sample.id} show={show} job={sample.post} status={sample.status} />;
}

function JobForm(props: { show: string; job: JobPost | null; status: JobStatus }) {
  const [saved, setSaved] = useState({ job: props.job, status: props.status });
  return (
    <JobFormPage
      {...saved}
      company={company}
      onSave={async (job, status) => {
        await pretend(props.show, { "save fails": offline });
        setSaved({ job, status });
      }}
    />
  );
}

export function ApplicantsPreview({ show }: { show: string }) {
  const { id } = useParams();
  const job = jobsFor(show).find((item) => item.id === id) ?? jobs[0]!;
  const [people, setPeople] = useState(() =>
    show === "nobody yet"
      ? []
      : (show === "long names" ? longApplicants : applicants).filter((one) => one.jobId === job.id),
  );
  if (show === "loading") return <ApplicantsLoading />;
  if (show === "did not load") return <DidNotLoad title="The applicants did not load" />;

  async function change(personId: string, status: (typeof people)[number]["status"]) {
    await pretend(show, { "change fails": offline });
    setPeople((current) => current.map((one) => (one.id === personId ? { ...one, status } : one)));
  }
  return (
    <ApplicantsPage
      job={{ title: job.post.title, status: job.status, salary: job.post.salary }}
      applicants={people}
      actions={{
        move: change,
        offer: (personId) => change(personId, "offer"),
        reject: (personId) => change(personId, "rejected"),
      }}
    />
  );
}
