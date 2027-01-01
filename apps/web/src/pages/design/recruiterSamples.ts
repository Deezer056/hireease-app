import type { ApplicationStatus, JobPost, JobStatus } from "@hireease/shared";
import imran from "../../assets/people/imran.jpg";
import kavin from "../../assets/people/kavin.jpg";
import nimesha from "../../assets/people/nimesha.jpg";
import tharushi from "../../assets/people/tharushi.jpg";
import { stages } from "../../components/hiring/status";
import type { Applicant } from "../recruiter/ApplicantsPage";
import type { RecruiterJob, WaitingPerson } from "../recruiter/RecruiterDashboard";

/** Made-up jobs and people for the recruiter screens. Used only while designing. */
type SampleJob = { id: string; post: JobPost; status: JobStatus; changedOn: string };
type SampleApplicant = Applicant & { jobId: string };

export const company = "Travel booking team";

export const jobs: SampleJob[] = [
  {
    id: "r1",
    status: "open",
    changedOn: "2026-12-11",
    post: {
      title: "React developer",
      city: "Colombo",
      remote: true,
      salary: 280000,
      years: 3,
      skills: ["React", "TypeScript"],
      description:
        "You build the pages people use to find and book trips. You work with one designer and two backend developers. We meet in the Colombo office twice a week, and the rest is up to you.",
    },
  },
  {
    id: "r2",
    status: "open",
    changedOn: "2026-12-20",
    post: {
      title: "Support engineer",
      city: "",
      remote: true,
      salary: 190000,
      years: null,
      skills: ["SQL", "English"],
      description: "You answer partners’ questions and find out why a booking failed.",
    },
  },
  {
    id: "r3",
    status: "draft",
    changedOn: "2026-12-29",
    post: {
      title: "Product designer",
      city: "Colombo",
      remote: false,
      salary: null,
      years: null,
      skills: [],
      description: "",
    },
  },
  {
    id: "r4",
    status: "closed",
    changedOn: "2026-11-30",
    post: {
      title: "Office coordinator",
      city: "Colombo",
      remote: false,
      salary: 120000,
      years: 2,
      skills: ["Bookkeeping"],
      description: "You keep the office running.",
    },
  },
];

type Short = [
  id: string,
  jobId: string,
  name: string,
  title: string,
  city: string,
  photo: string | null,
  status: ApplicationStatus,
  appliedOn: string,
];

const react = (years: string, place: string, met: [boolean, boolean, boolean, boolean]) => [
  { asked: "React", has: met[0] ? "React" : "Not in their skills", met: met[0] },
  { asked: "TypeScript", has: met[1] ? "TypeScript" : "Not in their skills", met: met[1] },
  { asked: "3 years’ experience", has: years, met: met[2] },
  { asked: "In Colombo or remote", has: place, met: met[3] },
];
const support = (sql: boolean) => [
  { asked: "SQL", has: sql ? "SQL" : "Not in their skills", met: sql },
  { asked: "English", has: "English", met: true },
  { asked: "Remote", has: "Open to remote work", met: true },
];

const person = (
  [id, jobId, name, title, city, photo, status, appliedOn]: Short,
  rest: Partial<Applicant> & Pick<Applicant, "match">,
): SampleApplicant => ({
  id,
  jobId,
  name,
  title,
  city,
  photo,
  status,
  appliedOn,
  skills: [],
  experience: [],
  cv: null,
  ...rest,
});

const job = (id: string, title: string, place: string, from: number, to: number | null) => ({
  id,
  title,
  place,
  from,
  to,
  details: "",
});

export const applicants: SampleApplicant[] = [
  person(
    [
      "p1",
      "r1",
      "Tharushi Fernando",
      "Frontend developer",
      "Colombo",
      tharushi,
      "applied",
      "2026-12-27",
    ],
    {
      match: react("4 years in total", "Lives in Colombo", [true, true, true, true]),
      skills: ["React", "TypeScript", "CSS", "Testing"],
      experience: [
        {
          ...job("w1", "Frontend developer", "Insurance company", 2024, null),
          details: "Rebuilt the claims form in React, so customers can send photos from a phone.",
        },
        job("w2", "Junior developer", "Web agency", 2022, 2024),
      ],
      cv: { name: "Tharushi-Fernando-CV.pdf", url: "#cv" },
    },
  ),
  person(
    [
      "p2",
      "r1",
      "Kavin Selvarajah",
      "Full-stack developer",
      "Dehiwala",
      kavin,
      "interview",
      "2026-12-13",
    ],
    {
      match: react("5 years in total", "Dehiwala, open to remote", [true, true, true, true]),
      skills: ["React", "TypeScript", "Node.js", "MongoDB", "CSS"],
      experience: [
        {
          ...job("w3", "Full-stack developer", "Hotel booking startup", 2023, null),
          details: "Built the booking pages in React and the payments service in Node.js.",
        },
        job("w4", "Junior web developer", "Design studio", 2021, 2023),
      ],
      cv: { name: "Kavin-CV.pdf", url: "#cv" },
    },
  ),
  person(
    ["p3", "r1", "Nimesha Ratnayake", "React developer", "Kandy", nimesha, "applied", "2026-12-28"],
    {
      match: react("2 years in total", "Kandy, open to remote", [true, true, false, true]),
      skills: ["React", "TypeScript", "Figma"],
      experience: [job("w5", "React developer", "Learning app", 2024, null)],
      cv: { name: "Nimesha_Ratnayake.pdf", url: "#cv" },
    },
  ),
  person(
    ["p4", "r1", "Dilani Perera", "Web developer", "Galle", null, "under_review", "2026-12-16"],
    {
      match: react("6 years in total", "Galle, not open to remote", [true, false, true, false]),
      skills: ["React", "JavaScript", "PHP"],
      experience: [job("w6", "Web developer", "Newspaper", 2020, null)],
    },
  ),
  person(["p5", "r1", "Imran Cader", "Vue developer", "Kandy", imran, "rejected", "2026-12-14"], {
    match: react("3 years in total", "Kandy, not open to remote", [false, true, true, false]),
    skills: ["Vue", "TypeScript"],
    experience: [job("w7", "Vue developer", "Clinic software team", 2023, null)],
  }),
  person(
    [
      "p6",
      "r1",
      "Ashan Wijesinghe",
      "Software engineer",
      "Colombo",
      null,
      "withdrawn",
      "2026-12-12",
    ],
    {
      match: react("7 years in total", "Lives in Colombo", [true, true, true, true]),
      skills: ["React", "TypeScript", "Java"],
    },
  ),
  person(
    [
      "p7",
      "r2",
      "Fathima Rizwan",
      "Support specialist",
      "Kurunegala",
      null,
      "applied",
      "2026-12-26",
    ],
    { match: support(true), skills: ["SQL", "English"] },
  ),
  person(
    ["p8", "r2", "Ruwan Jayasuriya", "Help desk agent", "Matara", null, "offer", "2026-12-21"],
    {
      match: support(false),
      skills: ["English"],
      experience: [job("w8", "Help desk agent", "Internet provider", 2021, null)],
    },
  ),
  person(
    ["p9", "r4", "Malini Gunasekara", "Office assistant", "Colombo", null, "hired", "2026-11-10"],
    {
      match: [
        { asked: "Bookkeeping", has: "Bookkeeping", met: true },
        { asked: "2 years’ experience", has: "9 years in total", met: true },
        { asked: "In Colombo", has: "Lives in Colombo", met: true },
      ],
      skills: ["Bookkeeping"],
    },
  ),
];

const longName = "Wickramasinghe Arachchilage Don Chandrasekara Bandaranayake-Gunawardena";
const longTitle = "Senior platform and infrastructure reliability engineer, fixed-term contract";

export const longJobs = jobs.map((item) => ({ ...item, post: { ...item.post, title: longTitle } }));
export const longApplicants = applicants.map((item) => ({
  ...item,
  name: longName,
  title: longTitle,
  city: "Sri Jayawardenepura Kotte",
  photo: null,
}));

/** The dashboard is counted from the applicants, so the two screens always agree. */
export function toDashboard(list: SampleJob[], people: SampleApplicant[]) {
  const rows: RecruiterJob[] = list.map(({ id, post, status, changedOn }) => ({
    id,
    title: post.title,
    city: post.city || null,
    remote: post.remote,
    status,
    changedOn,
    counts: Object.fromEntries(
      stages.map((stage) => [
        stage,
        people.filter((one) => one.jobId === id && one.status === stage).length,
      ]),
    ) as RecruiterJob["counts"],
  }));
  const waiting: WaitingPerson[] = people
    .filter((one) => one.status === "applied")
    .sort((a, b) => a.appliedOn.localeCompare(b.appliedOn))
    .map((one) => ({
      id: one.id,
      name: one.name,
      photo: one.photo,
      jobId: one.jobId,
      jobTitle: list.find((item) => item.id === one.jobId)!.post.title,
      met: one.match.filter((row) => row.met).length,
      asked: one.match.length,
      appliedOn: one.appliedOn,
    }));
  return { jobs: rows, waiting };
}
