import request from "supertest";
import { describe, expect, it } from "vitest";
import { apiErrorSchema, healthSchema } from "@hireease/shared";
import { createApp } from "./app.js";

const app = createApp();

describe("API basics", () => {
  it("reports that it is healthy", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(healthSchema.parse(res.body).status).toBe("ok");
  });

  it("answers unknown addresses with the standard error shape", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
    expect(apiErrorSchema.parse(res.body).error.code).toBe("not_found");
  });

  it("answers broken JSON with 400 and no internal details", async () => {
    const res = await request(app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send("{broken");
    expect(res.status).toBe(400);
    expect(apiErrorSchema.parse(res.body).error).toEqual({
      code: "bad_request",
      message: "The request could not be read",
    });
  });
});
