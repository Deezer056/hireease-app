import { ButtonLink } from "../components/ui/Button";

export function NotFoundPage() {
  return (
    <main className="mx-auto max-w-xl px-gutter py-24">
      <h1 className="text-section">Page not found</h1>
      <ButtonLink to="/" className="mt-6">
        Go to the home page
      </ButtonLink>
    </main>
  );
}
