import type { CandidateProfile } from "@hireease/shared";
import type { CandidateApplication, SuggestedJob } from "../candidate/CandidateDashboard";

/** Made-up people, companies and jobs. Used only while designing. */
export const applications: CandidateApplication[] = [
  {
    id: "a1",
    jobId: "aj1",
    title: "React developer",
    company: "Travel booking team",
    city: "Colombo",
    salary: 280000,
    status: "offer",
    appliedOn: "2026-12-02",
    changedOn: "2026-12-28",
  },
  {
    id: "a2",
    jobId: "aj2",
    title: "Full-stack developer",
    company: "Clinic software team",
    city: "Kandy",
    salary: 310000,
    status: "interview",
    appliedOn: "2026-12-09",
    changedOn: "2026-12-22",
  },
  {
    id: "a3",
    jobId: "aj3",
    title: "Frontend developer",
    company: "Online school",
    city: "Galle",
    salary: null,
    status: "under_review",
    appliedOn: "2026-12-14",
    changedOn: "2026-12-18",
  },
  {
    id: "a4",
    jobId: "aj4",
    title: "Node.js developer",
    company: "Delivery app team",
    city: null,
    salary: 260000,
    status: "applied",
    appliedOn: "2026-12-27",
    changedOn: "2026-12-27",
  },
  {
    id: "a5",
    jobId: "aj5",
    title: "Web developer",
    company: "Hotel group",
    city: "Negombo",
    salary: 190000,
    status: "rejected",
    appliedOn: "2026-11-20",
    changedOn: "2026-12-05",
  },
  {
    id: "a6",
    jobId: "aj6",
    title: "Junior developer",
    company: "Print shop",
    city: "Colombo",
    salary: null,
    status: "withdrawn",
    appliedOn: "2026-11-11",
    changedOn: "2026-11-16",
  },
];

export const suggestions: SuggestedJob[] = [
  {
    id: "j1",
    title: "Senior React developer",
    company: "Banking app team",
    city: "Colombo",
    met: 4,
    asked: 4,
    reason: "Uses React and Node.js. Asks for 4 years. Remote possible.",
  },
  {
    id: "j2",
    title: "Product engineer",
    company: "Farm supplies shop",
    city: "Kurunegala",
    met: 3,
    asked: 4,
    reason: "Gap: they want someone in Kurunegala.",
  },
  {
    id: "j3",
    title: "Vue developer",
    company: "News website",
    city: null,
    met: 2,
    asked: 3,
    reason: "Gap: needs Vue.",
  },
];

export const longApplications: CandidateApplication[] = [
  {
    ...applications[0]!,
    title: "Senior platform and infrastructure reliability engineer, fixed-term contract",
    company: "International Development and Humanitarian Logistics Coordination Partnership",
    city: "Sri Jayawardenepura Kotte",
    salary: 1250000,
  },
  {
    ...applications[1]!,
    title: "Senior platform and infrastructure reliability engineer, fixed-term contract",
    company: "International Development and Humanitarian Logistics Coordination Partnership",
    city: "Sri Jayawardenepura Kotte",
    salary: 1250000,
  },
];

export const fullProfile: CandidateProfile = {
  name: "Kavin Selvarajah",
  title: "Full-stack developer",
  city: "Dehiwala",
  remote: true,
  skills: ["React", "TypeScript", "Node.js", "MongoDB", "CSS"],
  experience: [
    {
      id: "e1",
      title: "Full-stack developer",
      place: "Hotel booking startup",
      from: 2023,
      to: null,
      details: "Built the booking pages in React and the payments service in Node.js.",
    },
    {
      id: "e2",
      title: "Junior web developer",
      place: "Design studio",
      from: 2021,
      to: 2023,
      details: "",
    },
  ],
  education: [
    {
      id: "s1",
      title: "BSc in Information Technology",
      place: "A university in Colombo",
      from: 2017,
      to: 2021,
      details: "",
    },
  ],
};

export const newProfile: CandidateProfile = {
  name: "Kavin Selvarajah",
  title: "",
  city: "",
  remote: false,
  skills: [],
  experience: [],
  education: [],
};

export const longProfile: CandidateProfile = {
  ...fullProfile,
  name: "Wickramasinghe Arachchilage Don Chandrasekara Bandaranayake-Gunawardena",
  title: "Senior full-stack developer and technical team lead for payments",
  city: "Sri Jayawardenepura Kotte",
  skills: [
    ...fullProfile.skills,
    "Continuous integration and delivery",
    "Supercalifragilisticexpialidociousness",
    "PostgreSQL",
    "Accessibility testing",
    "සිංහල",
    "தமிழ்",
  ],
};
