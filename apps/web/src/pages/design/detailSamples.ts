import type { Company } from "@hireease/shared";
import type { MatchRow } from "../../components/hiring/MatchTable";
import type { JobDetails } from "../candidate/JobPage";
import type { Offer } from "../candidate/OfferPage";
import type { CompanyJob } from "../company/CompanyPage";
import { applications, fullProfile } from "./samples";
import { sampleJobs, type SampleJob } from "./searchSamples";

/** Made-up jobs, offers and companies for the pages about one of each. Used only while designing. */
export const sampleLogo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#006a68" d="M8 40 32 10l24 30H42L32 27 22 40z"/><path fill="#ff9274" d="M8 48h48v6H8z"/></svg>',
)}`;

const travel =
  "We help people plan and book trips around Sri Lanka, from train seats to small guest houses.\n\nWe are 14 people: five build the product, four look after partners, and the rest run the company. Most of us work from home and meet in Colombo twice a week.";

const idOf = (company: string) => company.toLowerCase().replaceAll(" ", "-");
const applied: Record<string, [skills: string[], years: number, description: string]> = {
  aj1: [
    ["React", "TypeScript"],
    3,
    "You build the pages people use to find and book trips. You work with one designer and two backend developers.\n\nWe meet in the Colombo office twice a week, and the rest is up to you. In the first month you take over the search page, which is slow on older phones.",
  ],
  aj2: [
    ["React", "Node", "MongoDB"],
    4,
    "You build the booking system that clinics use every day.",
  ],
  aj3: [["React", "CSS"], 2, "You make lessons easy to follow on a small phone."],
  aj4: [["Node"], 3, "You build the service that matches riders with deliveries."],
  aj5: [["Vue"], 2, "You look after the websites of six hotels."],
  aj6: [["CSS"], 1, "You keep the order form working."],
};

const all: SampleJob[] = [
  ...sampleJobs,
  ...applications.map((one): SampleJob => {
    const [skills, years, description] = applied[one.jobId]!;
    const { title, company, city, salary } = one;
    return {
      id: one.jobId,
      title,
      company,
      city,
      salary,
      remote: true,
      skills,
      years,
      description,
    };
  }),
];

/** Kavin, compared with one job. */
function match(job: SampleJob): MatchRow[] {
  const near = job.remote || job.city === fullProfile.city;
  return [
    ...job.skills.map((skill) => {
      const has = fullProfile.skills.find((one) => one.startsWith(skill));
      return { asked: skill, has: has ?? "Not in your skills", met: Boolean(has) };
    }),
    {
      asked: `${job.years} years’ experience`.replace(/^1 years’/, "1 year’s"),
      has: "5 years in total",
      met: job.years <= 5,
    },
    {
      asked: job.city ? (job.remote ? `In ${job.city} or remote` : `In ${job.city}`) : "Remote",
      has: "Dehiwala, open to remote",
      met: near,
    },
  ];
}

export function findJob(id = ""): JobDetails {
  const job = all.find((one) => one.id === id) ?? all.find((one) => one.id === "j2")!;
  return {
    id: job.id,
    title: job.title,
    company: {
      id: idOf(job.company),
      name: job.company,
      logo: job.company === "Travel booking team" ? sampleLogo : null,
      description: job.company === "Travel booking team" ? travel : "",
    },
    city: job.city,
    remote: job.remote,
    salary: job.salary,
    description: job.description,
    postedOn: "2026-12-08",
    open: true,
    match: match(job),
  };
}

export const findApplication = (jobId: string) =>
  applications.find((one) => one.jobId === jobId) ?? null;

export const offer: Offer = {
  id: "a1",
  job: { id: "aj1", title: "React developer", city: "Colombo", salary: 280000 },
  company: { id: "travel-booking-team", name: "Travel booking team" },
  terms: {
    salary: 300000,
    startOn: "2027-02-01",
    message:
      "We enjoyed meeting you, and everyone wants to work with you.\n\nThe first three months are a trial period. You get 14 days of holiday a year, and we lend you a laptop.",
  },
  sentOn: "2026-12-28",
  status: "sent",
};

export const travelCompany: Company & { id: string } = {
  id: "travel-booking-team",
  name: "Travel booking team",
  website: "https://example.com",
  description: travel,
};

export function findCompany(id = "") {
  const jobs = all.filter((one) => idOf(one.company) === id);
  const known = id === travelCompany.id || jobs.length === 0;
  return {
    company: known ? travelCompany : { id, name: jobs[0]!.company, website: "", description: "" },
    logo: known ? sampleLogo : null,
    jobs: jobs.map((job): CompanyJob => {
      const rows = match(job);
      return {
        id: job.id,
        title: job.title,
        city: job.city,
        remote: job.remote,
        salary: job.salary,
        fit: { met: rows.filter((row) => row.met).length, asked: rows.length },
      };
    }),
  };
}

const longCompany = "International Development and Humanitarian Logistics Coordination Partnership";
const longTitle = "Senior platform and infrastructure reliability engineer, fixed-term contract";
const longText = `https://example.com/${"a-very-long-address-".repeat(6)}\n${travel}\n${travel}`;

export const longJob = (job: JobDetails): JobDetails => ({
  ...job,
  title: longTitle,
  company: { ...job.company, name: longCompany, logo: null, description: longText },
  city: "Sri Jayawardenepura Kotte",
  description: longText,
  match: [
    { asked: "Supercalifragilisticexpialidociousness", has: "Not in your skills", met: false },
    ...job.match,
  ],
});
export const longOffer: Offer = {
  ...offer,
  job: { ...offer.job, title: longTitle },
  company: { ...offer.company, name: longCompany },
  terms: { ...offer.terms, salary: 1250000, message: longText },
};
export const longCompanyDetails = {
  id: travelCompany.id,
  name: longCompany,
  website: `https://example.com/${"about-us-".repeat(12)}`,
  description: longText,
};
