import { describe, expect, it } from "vitest";
import {
  jobAsks,
  jobPostSchema,
  missingToPublish,
  offerTermsSchema,
  type JobPost,
} from "./jobPost.js";

const job: JobPost = {
  title: "React developer",
  city: "Colombo",
  remote: true,
  salary: 280000,
  years: 3,
  skills: ["React"],
  description: "Build the booking pages.",
};

describe("a job post", () => {
  it("can be saved as a draft with only a title", () => {
    const draft = { ...job, city: "", salary: null, years: null, skills: [], description: "" };
    expect(jobPostSchema.safeParse(draft).success).toBe(true);
    expect(jobPostSchema.safeParse({ ...draft, title: " " }).success).toBe(false);
    expect(Object.keys(missingToPublish({ ...draft, remote: false }))).toEqual([
      "city",
      "skills",
      "description",
    ]);
  });

  it("can be published without a city when it is remote", () => {
    expect(missingToPublish(job)).toEqual({});
    expect(missingToPublish({ ...job, city: "" })).toEqual({});
    expect(missingToPublish({ ...job, city: "", remote: false })).toHaveProperty("city");
  });

  it("refuses an amount that is not a number", () => {
    expect(jobPostSchema.safeParse({ ...job, salary: NaN }).success).toBe(false);
    expect(jobPostSchema.safeParse({ ...job, salary: 0 }).success).toBe(false);
  });

  it("says what people are compared with", () => {
    expect(jobAsks(job)).toEqual(["React", "3 years’ experience", "In Colombo or remote"]);
    expect(jobAsks({ ...job, years: 1, city: "" })).toEqual([
      "React",
      "1 year’s experience",
      "Remote",
    ]);
  });
});

describe("an offer", () => {
  const schema = offerTermsSchema("2027-01-10");
  it("starts today or later", () => {
    const offer = { salary: 280000, startOn: "2027-01-10", message: "" };
    expect(schema.safeParse(offer).success).toBe(true);
    expect(schema.safeParse({ ...offer, startOn: "2027-01-09" }).success).toBe(false);
    expect(schema.safeParse({ ...offer, startOn: "" }).success).toBe(false);
  });
});
