import { describe, expect, it } from "vitest";
import { companySchema } from "./company.js";

const website = (typed: string) =>
  companySchema.safeParse({ name: "Shop", website: typed, description: "" });

describe("company website", () => {
  it("adds the part people leave out", () => {
    expect(website(" example.com/jobs ").data?.website).toBe("https://example.com/jobs");
    expect(website("http://example.com").data?.website).toBe("http://example.com");
    expect(website("").data?.website).toBe("");
  });

  it("refuses anything that is not a web page", () => {
    for (const typed of ["javascript:alert(1)", "our website", "example", "mailto:a@example.com"])
      expect(website(typed).success, typed).toBe(false);
  });
});
