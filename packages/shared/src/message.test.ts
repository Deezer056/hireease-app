import { describe, expect, it } from "vitest";
import { firstMessageSchema, messageTextSchema } from "./message.js";

describe("messages", () => {
  it("trims, and refuses an empty or endless one", () => {
    expect(messageTextSchema.parse("  Hello ")).toBe("Hello");
    expect(messageTextSchema.safeParse(" \n ").success).toBe(false);
    expect(messageTextSchema.safeParse("a".repeat(2001)).success).toBe(false);
  });

  it("needs a job for the first one", () => {
    expect(firstMessageSchema.safeParse({ jobId: "", text: "Hello" }).success).toBe(false);
  });
});
