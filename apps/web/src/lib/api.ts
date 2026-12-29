import { apiErrorSchema, healthSchema, type Health } from "@hireease/shared";

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiRequestError";
  }
}

async function getJson(path: string, signal?: AbortSignal): Promise<unknown> {
  const res = await fetch(`/api${path}`, { signal });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const parsed = apiErrorSchema.safeParse(body);
    throw new ApiRequestError(
      res.status,
      parsed.success ? parsed.data.error.message : "The server did not respond properly",
    );
  }
  return body;
}

export async function getHealth(signal?: AbortSignal): Promise<Health> {
  return healthSchema.parse(await getJson("/health", signal));
}
