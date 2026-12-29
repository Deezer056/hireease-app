import express, { type Express } from "express";
import helmet from "helmet";
import { errorHandler, notFound } from "./middleware/errors.js";
import { healthRouter } from "./routes/health.js";

/** Builds the app without starting a server, so tests can use it directly. */
export function createApp(): Express {
  const app = express();
  app.use(helmet());
  app.use(express.json({ limit: "100kb" }));

  app.use("/api/health", healthRouter);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
