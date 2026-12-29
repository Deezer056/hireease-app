import { Router } from "express";
import type { Health } from "@hireease/shared";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const body: Health = {
    status: "ok",
    service: "hireease-api",
    uptimeSeconds: Math.round(process.uptime()),
  };
  res.set("Cache-Control", "no-store").json(body);
});
