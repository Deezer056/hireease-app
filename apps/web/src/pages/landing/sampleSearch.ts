import imran from "../../assets/people/imran.jpg";
import kavin from "../../assets/people/kavin.jpg";
import nimesha from "../../assets/people/nimesha.jpg";
import tharushi from "../../assets/people/tharushi.jpg";

// A small search that runs in the browser so visitors can try the idea. Phase 4 builds the real one.

const skills = ["React", "Vue", "Node", "TypeScript", "Figma", "Python", "PHP", "Java"];
const cities = ["Colombo", "Dehiwala", "Kandy", "Galle", "Jaffna", "Negombo"];

type Condition =
  { kind: "skill" | "city"; value: string } | { kind: "years"; value: number } | { kind: "remote" };

type Check = { met: boolean; text: string };
export type Result = {
  id: string;
  title: string;
  place: string;
  photo?: string;
  met: number;
  of: number;
  note: string;
};

type Person = {
  name: string;
  city: string;
  years: number;
  photo: string;
  skills: Partial<Record<string, number>>;
};

/** Everything here is made up. */
const people: Person[] = [
  {
    name: "Tharushi Fernando",
    city: "Colombo",
    years: 4,
    photo: tharushi,
    skills: { React: 4, TypeScript: 3 },
  },
  {
    name: "Kavin Selvarajah",
    city: "Dehiwala",
    years: 5,
    photo: kavin,
    skills: { React: 3, Node: 5 },
  },
  {
    name: "Nimesha Ratnayake",
    city: "Colombo",
    years: 2,
    photo: nimesha,
    skills: { React: 2, Figma: 2 },
  },
  { name: "Imran Cader", city: "Kandy", years: 6, photo: imran, skills: { Vue: 5, TypeScript: 2 } },
];

const jobs = [
  {
    title: "React developer",
    team: "Travel booking team",
    city: "Colombo",
    skills: ["React"],
    years: 3,
    remote: true,
  },
  {
    title: "Full-stack developer",
    team: "Logistics team",
    city: "Colombo",
    skills: ["React", "Node"],
    years: 4,
    remote: false,
  },
  {
    title: "Vue developer",
    team: "Clinic software team",
    city: "Kandy",
    skills: ["Vue"],
    years: 2,
    remote: true,
  },
  {
    title: "Junior frontend developer",
    team: "Online shop",
    city: "Galle",
    skills: ["React", "TypeScript"],
    years: 1,
    remote: true,
  },
  {
    title: "Node developer",
    team: "Payments team",
    city: "Colombo",
    skills: ["Node"],
    years: 4,
    remote: false,
  },
];

const plural = (n: number) => `${n} year${n === 1 ? "" : "s"}`;

/** The words this search understands, in the order they appear. */
export const understood = new RegExp(
  `(\\b(?:${[...skills, ...cities].join("|")}|remote)\\b|\\d+\\s*\\+?\\s*(?:years?|yrs?)’?)`,
  "gi",
);

export function readSearch(text: string): Condition[] {
  const has = (word: string) => new RegExp(`\\b${word}\\b`, "i").test(text);
  const years = /(\d+)\s*\+?\s*(?:years?|yrs?)/i.exec(text);
  return [
    ...skills.filter(has).map((value) => ({ kind: "skill" as const, value })),
    ...cities.filter(has).map((value) => ({ kind: "city" as const, value })),
    ...(years ? [{ kind: "years" as const, value: Number(years[1]) }] : []),
    ...(has("remote") ? [{ kind: "remote" as const }] : []),
  ];
}

function summary(checks: Check[]) {
  const gaps = checks.filter((check) => !check.met).map((check) => check.text);
  return {
    met: checks.length - gaps.length,
    of: checks.length,
    note: gaps.length ? `Gap: ${gaps.join("; ")}` : checks.map((check) => check.text).join(", "),
  };
}

const best = (results: Result[]) => results.sort((a, b) => b.met - a.met).slice(0, 3);

export function findPeople(text: string): Result[] {
  const conditions = readSearch(text);
  if (!conditions.length) return [];
  return best(
    people.map((person) => {
      const checks = conditions.map((asked): Check => {
        if (asked.kind === "skill") {
          const years = person.skills[asked.value];
          return years
            ? { met: true, text: `${asked.value}, ${plural(years)}` }
            : { met: false, text: `no ${asked.value} listed` };
        }
        if (asked.kind === "city") {
          const near = [person.city, asked.value].sort().join() === "Colombo,Dehiwala";
          const met = person.city === asked.value;
          return {
            met,
            text:
              !met && near ? `${person.city}, next to ${asked.value}` : `lives in ${person.city}`,
          };
        }
        if (asked.kind === "years") {
          return { met: person.years >= asked.value, text: `${plural(person.years)} in total` };
        }
        return { met: true, text: "open to remote" };
      });
      return {
        id: person.name,
        title: person.name,
        place: person.city,
        photo: person.photo,
        ...summary(checks),
      };
    }),
  );
}

export function findJobs(text: string): Result[] {
  const conditions = readSearch(text);
  if (!conditions.length) return [];
  return best(
    jobs.map((job) => {
      const checks = conditions.map((has): Check => {
        if (has.kind === "skill") {
          return job.skills.includes(has.value)
            ? { met: true, text: `uses ${has.value}` }
            : { met: false, text: `needs ${job.skills.join(" and ")}` };
        }
        if (has.kind === "city")
          return { met: job.city === has.value, text: `based in ${job.city}` };
        if (has.kind === "years") {
          return { met: has.value >= job.years, text: `asks for ${plural(job.years)}` };
        }
        return { met: job.remote, text: job.remote ? "remote possible" : "office only" };
      });
      return {
        id: job.title,
        title: job.title,
        place: `${job.team}, ${job.city}`,
        ...summary(checks),
      };
    }),
  );
}
