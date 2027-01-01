import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router";
import { AccountsSoonPage } from "./pages/AccountsSoonPage";
import { LandingPage } from "./pages/landing/LandingPage";
import { NotFoundPage } from "./pages/NotFoundPage";

// Left out of the real site: the build drops this whole branch.
const ScreenPreviews = import.meta.env.DEV
  ? lazy(async () => ({ default: (await import("./pages/design/ScreenPreviews")).ScreenPreviews }))
  : null;

export function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/sign-in" element={<AccountsSoonPage />} />
        <Route path="/sign-up" element={<AccountsSoonPage />} />
        {ScreenPreviews && <Route path="/design/*" element={<ScreenPreviews />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
