import type { MatchRow } from "../../components/hiring/MatchTable";
import type { Found } from "../../lib/useSearch";
import type { FoundJob } from "../candidate/FindJobsPage";
import { readSearch, understood } from "../landing/sampleSearch";
import type { Conversation, Message } from "../messages/MessagesPage";
import type { FoundPerson } from "../recruiter/FindPeoplePage";
import { applicants } from "./recruiterSamples";

/** A search over made-up people and jobs that runs in the browser. Phase 4 builds the real one. */
const plural = (n: number) => (n === 1 ? "1 year" : `${n} years`);
const heardIn = (text: string) => [...text.matchAll(understood)].map(([part]) => part);
const met = (match: MatchRow[]) => match.filter((row) => row.met).length;
const closest = <T extends { match: MatchRow[] }>(list: T[]) =>
  list.filter((one) => met(one.match) > 0).sort((a, b) => met(b.match) - met(a.match));

const years: Record<string, number> = { p1: 4, p2: 5, p3: 2, p4: 6, p5: 3, p6: 7, p7: 3, p8: 5 };
const remote = ["p2", "p3", "p7"];

export function findPeople(text: string): Found<FoundPerson> {
  const asks = readSearch(text);
  const people = applicants
    .filter((one) => one.id in years && asks.length > 0)
    .map((one): FoundPerson => {
      const open = remote.includes(one.id);
      const total = years[one.id]!;
      return {
        id: one.id,
        name: one.name,
        title: one.title,
        city: one.city,
        photo: one.photo,
        skills: one.skills,
        remote: open,
        match: asks.map((ask): MatchRow => {
          if (ask.kind === "skill") {
            const has = one.skills.find((skill) => skill.startsWith(ask.value));
            return { asked: ask.value, has: has ?? "Not in their skills", met: Boolean(has) };
          }
          if (ask.kind === "city") {
            return {
              asked: `In ${ask.value}`,
              has: `Lives in ${one.city}`,
              met: one.city === ask.value,
            };
          }
          if (ask.kind === "years") {
            return {
              asked: `${plural(ask.value)}’ experience`.replace("year’", "year’s"),
              has: `${plural(total)} in total`,
              met: total >= ask.value,
            };
          }
          return {
            asked: "Remote",
            has: open ? "Open to remote work" : "Not open to remote",
            met: open,
          };
        }),
      };
    });
  return { heard: heardIn(text), simple: false, results: closest(people) };
}

export type SampleJob = Omit<FoundJob, "match" | "applied"> & { skills: string[]; years: number };
export const sampleJobs: SampleJob[] = [
  {
    id: "j1",
    title: "Senior React developer",
    company: "Banking app team",
    city: "Colombo",
    remote: true,
    salary: 350000,
    skills: ["React", "Node"],
    years: 4,
    description:
      "You lead the web version of a banking app. The team is six people, and you choose how the front end grows.",
  },
  {
    id: "j4",
    title: "React developer",
    company: "School records team",
    city: "Galle",
    remote: true,
    salary: 240000,
    skills: ["React"],
    years: 2,
    description:
      "You build the pages teachers use to mark attendance. Two visits a month to Galle.",
  },
  {
    id: "j2",
    title: "Product engineer",
    company: "Farm supplies shop",
    city: "Kurunegala",
    remote: false,
    salary: null,
    skills: ["React", "Node"],
    years: 3,
    description: "You talk to farmers, then build what they need for ordering and delivery.",
  },
  {
    id: "j3",
    title: "Vue developer",
    company: "News website",
    city: "Kandy",
    remote: true,
    salary: 220000,
    skills: ["Vue"],
    years: 2,
    description: "You keep a busy news site fast, and help editors publish from their phones.",
  },
  {
    id: "j5",
    title: "Node developer",
    company: "Payments team",
    city: "Colombo",
    remote: false,
    salary: 320000,
    skills: ["Node", "TypeScript"],
    years: 5,
    description: "You build the services that move card payments, with careful tests.",
  },
];

export function findJobs(text: string, applied: string[]): Found<FoundJob> {
  const says = readSearch(text);
  const skills = says.flatMap((one) => (one.kind === "skill" ? [one.value] : []));
  const city = says.flatMap((one) => (one.kind === "city" ? [one.value] : []))[0];
  const total = says.flatMap((one) => (one.kind === "years" ? [one.value] : []))[0];
  const wantsRemote = says.some((one) => one.kind === "remote");
  const results = says.length
    ? sampleJobs.map(({ skills: needed, years: least, ...job }): FoundJob => {
        const match: MatchRow[] = needed.map((skill) => ({
          asked: skill,
          has: skills.includes(skill) ? skill : "You did not mention it",
          met: skills.includes(skill),
        }));
        if (total !== undefined) {
          match.push({
            asked: `${plural(least)}’ experience`,
            has: plural(total),
            met: total >= least,
          });
        }
        if (city || wantsRemote) {
          match.push({
            asked: job.remote ? `In ${job.city} or remote` : `In ${job.city}`,
            has: [city && `Lives in ${city}`, wantsRemote && "Wants remote work"]
              .filter(Boolean)
              .join(", "),
            met: city === job.city || job.remote,
          });
        }
        return { ...job, match, applied: applied.includes(job.id) };
      })
    : [];
  return { heard: heardIn(text), simple: false, results: closest(results) };
}

const said = (id: string, mine: boolean, sentAt: string, text: string, read = true): Message => ({
  id,
  mine,
  sentAt,
  text,
  read,
});

export const recruiterTalks: Conversation[] = [
  {
    id: "c1",
    name: "Kavin Selvarajah",
    photo: applicants[1]!.photo,
    job: { id: "r1", title: "React developer" },
    applicantId: "p2",
    gaps: [],
    unread: 2,
    messages: [
      said(
        "m1",
        true,
        "2026-12-29T09:10",
        "Hi Kavin, your React work fits. Could you come to our Colombo office twice a week?",
      ),
      said(
        "m2",
        false,
        "2026-12-29T09:42",
        "Yes. Dehiwala is close, so two days works well for me.",
      ),
      said("m3", true, "2026-12-29T09:50", "Great. Are you free on Thursday at 10?"),
      said("m4", false, "2026-12-30T08:05", "Thursday at 10 is good. Is it at your office?"),
      said(
        "m5",
        false,
        "2026-12-30T08:06",
        "I can also bring the booking pages I built, if you want to see them.",
      ),
    ],
  },
  {
    id: "c2",
    name: "Nimesha Ratnayake",
    photo: applicants[2]!.photo,
    job: { id: "r1", title: "React developer" },
    applicantId: "p3",
    gaps: ["3 years’ experience"],
    unread: 0,
    messages: [],
  },
  {
    id: "c3",
    name: "Dilani Perera",
    photo: null,
    job: { id: "r1", title: "React developer" },
    applicantId: "p4",
    gaps: ["TypeScript", "In Colombo or remote"],
    unread: 0,
    messages: [
      said("m6", true, "2026-12-18T14:20", "Hi Dilani, have you used TypeScript before?"),
      said(
        "m7",
        false,
        "2026-12-18T16:02",
        "Only in a course. I use JavaScript every day, and I would like to learn it properly.",
      ),
      said("m8", true, "2026-12-19T09:00", "Thank you for being open about it.", false),
    ],
  },
];

export const candidateTalks: Conversation[] = [
  {
    id: "c1",
    name: "Travel booking team",
    photo: null,
    job: { id: "r1", title: "React developer" },
    applicantId: "p2",
    gaps: [],
    unread: 1,
    messages: recruiterTalks[0]!.messages
      .slice(0, 3)
      .map((message) => ({ ...message, mine: !message.mine })),
  },
  {
    id: "c4",
    name: "Clinic software team",
    photo: null,
    job: { id: "aj2", title: "Full-stack developer" },
    applicantId: null,
    gaps: ["In Kandy"],
    unread: 0,
    messages: [
      said(
        "m9",
        false,
        "2026-12-22T11:30",
        "We liked your application. Could you travel to Kandy once a month?",
      ),
    ],
  },
];

const word = "Wickramasinghe Arachchilage Don Chandrasekara Bandaranayake-Gunawardena";
const long =
  "Our address is https://example.com/a-very-long-address-without-any-spaces-that-has-to-wrap-somewhere-sensible-on-a-small-phone\nThe second line stays a second line.";
export const longTalks: Conversation[] = recruiterTalks.map((one) => ({
  ...one,
  name: word,
  photo: null,
  job: {
    ...one.job,
    title: "Senior platform and infrastructure reliability engineer, fixed-term contract",
  },
  messages: one.messages.map((message) => ({ ...message, text: `${message.text}\n${long}` })),
}));

export const longPeople = (found: Found<FoundPerson>): Found<FoundPerson> => ({
  ...found,
  results: found.results.map((one) => ({
    ...one,
    name: word,
    title: "Senior platform and infrastructure reliability engineer, fixed-term contract",
    city: "Sri Jayawardenepura Kotte",
    photo: null,
  })),
});
export const longJobs = (found: Found<FoundJob>): Found<FoundJob> => ({
  ...found,
  results: found.results.map((one) => ({
    ...one,
    title: "Senior platform and infrastructure reliability engineer, fixed-term contract",
    company: "International Development and Humanitarian Logistics Coordination Partnership",
  })),
});
