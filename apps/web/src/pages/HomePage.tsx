import { useQuery } from "@tanstack/react-query";
import { getHealth } from "../lib/api";

/** Temporary page that proves the web app and API are connected. Phase 1 replaces it. */
export function HomePage() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: ({ signal }) => getHealth(signal),
    retry: 2,
  });

  return (
    <main className="mx-auto max-w-xl px-6 py-24">
      <h1 className="text-3xl font-semibold">HireEase</h1>
      <p className="mt-3 text-neutral-700">
        Find a job, or find the right person for one. This project is being built.
      </p>
      <p className="mt-8" role="status">
        {health.isPending && "Connecting to the API…"}
        {health.isError && "The API is not reachable."}
        {health.isSuccess && "The API is connected."}
      </p>
      {health.isError && (
        <button
          type="button"
          className="mt-3 rounded border border-neutral-400 px-4 py-2"
          onClick={() => void health.refetch()}
        >
          Try again
        </button>
      )}
    </main>
  );
}
