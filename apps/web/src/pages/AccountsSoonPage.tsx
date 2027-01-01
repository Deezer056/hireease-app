import { ButtonLink } from "../components/ui/Button";

/** Stands in for sign in and sign up on the real site. Phase 2 replaces it. */
export function AccountsSoonPage() {
  return (
    <main className="mx-auto max-w-xl px-gutter py-24">
      <h1 className="text-section">You can’t sign in yet</h1>
      <p className="mt-4 text-lead text-ink-soft">
        HireEase is still being built, and accounts come next. You can try a sample search on the
        home page.
      </p>
      <ButtonLink to="/" className="mt-6">
        Go to the home page
      </ButtonLink>
    </main>
  );
}
