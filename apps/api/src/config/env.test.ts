import { describe, expect, it } from "vitest";
import { loadEnv } from "./env.js";

describe("loadEnv", () => {
  it("uses safe defaults", () => {
    expect(loadEnv({})).toEqual({ NODE_ENV: "development", PORT: 4000 });
  });

  it("names a bad setting without printing its value", () => {
    expect(() => loadEnv({ PORT: "secret-value" })).toThrow(/^Invalid or missing settings: PORT$/);
  });
});
