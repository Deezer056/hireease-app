import { useState } from "react";
import { LoadError } from "../../components/ui/Feedback";

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** Stands in for the API. */
export async function pretend(show: string, failures: Record<string, () => Error>) {
  await wait(show === "slow" ? 9000 : 700);
  const failure = failures[show];
  if (failure) throw failure();
}

export const offline = () => new Error("offline");

export function DidNotLoad({ title }: { title: string }) {
  const [trying, setTrying] = useState(false);
  return (
    <main className="px-gutter">
      <LoadError
        title={title}
        retrying={trying}
        onRetry={() => {
          setTrying(true);
          void wait(1500).then(() => setTrying(false));
        }}
      >
        The server may be waking up, which can take about a minute.
      </LoadError>
    </main>
  );
}
