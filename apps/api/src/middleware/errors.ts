import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiError } from "@hireease/shared";

/** Throw this for any expected failure, for example `new HttpError(404, "not_found", "Job not found")`. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export const notFound: RequestHandler = () => {
  throw new HttpError(404, "not_found", "This address does not exist");
};

function toHttpError(err: unknown): HttpError {
  if (err instanceof HttpError) return err;

  // Errors from Express itself, such as broken JSON or a body that is too large.
  if (err instanceof Error && "status" in err && typeof err.status === "number") {
    if (err.status === 413) return new HttpError(413, "too_large", "The request is too large");
    if (err.status >= 400 && err.status < 500) {
      return new HttpError(err.status, "bad_request", "The request could not be read");
    }
  }
  return new HttpError(500, "internal_error", "Something went wrong");
}

// Express recognises an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const httpError = toHttpError(err);
  if (httpError.status >= 500) console.error(err);

  const body: ApiError = { error: { code: httpError.code, message: httpError.message } };
  res.status(httpError.status).json(body);
};
