import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./App";

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
});

describe("App", () => {
  it("opens on the landing page, which says its people are made up", () => {
    renderAt("/");
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(screen.getByText(/The people and jobs on this page are made up/)).toBeTruthy();
  });

  it("says accounts are not ready, from the landing page's own links", () => {
    renderAt("/");
    fireEvent.click(screen.getByRole("link", { name: "Sign up" }));
    expect(screen.getByRole("heading", { name: "You can’t sign in yet" })).toBeTruthy();
  });

  it("shows a not-found page for unknown addresses", () => {
    renderAt("/no-such-page");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeTruthy();
  });
});
