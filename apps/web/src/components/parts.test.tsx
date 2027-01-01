import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initials } from "../lib/initials";
import { Portrait } from "./hiring/Portrait";
import { StageTracker } from "./hiring/StageTracker";
import { AppHeader } from "./ui/AppHeader";
import { Button } from "./ui/Button";
import { TextField } from "./ui/Field";
import { SearchBar } from "./ui/SearchBar";
import { Switch } from "./ui/Switch";

afterEach(cleanup);

describe("initials", () => {
  it.each([
    ["Kavin Selvarajah", "KS"],
    ["  Imran  ", "I"],
    ["Wickramasinghe Don Bandaranayake", "WB"],
    ["", "?"],
  ])("turns %j into %j", (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

describe("Portrait", () => {
  it("shows initials when the photo fails, and tries again when the photo changes", () => {
    const { container, rerender } = render(<Portrait name="Kavin Selvarajah" photo="/a.jpg" />);
    fireEvent.error(container.querySelector("img")!);
    expect(screen.getByText("KS")).toBeTruthy();
    rerender(<Portrait name="Kavin Selvarajah" photo="/b.jpg" />);
    expect(container.querySelector("img")?.getAttribute("src")).toBe("/b.jpg");
  });
});

describe("Button", () => {
  it("cannot be pressed or submit a form while busy, but keeps its place for the keyboard", () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" busyLabel="Saving…" onClick={onClick}>
          Save
        </Button>
      </form>,
    );
    const button = screen.getByRole("button", { name: "Saving…" });
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    button.focus();
    expect(document.activeElement).toBe(button);
  });
});

describe("SearchBar", () => {
  it("sends the words without spaces around them", () => {
    const onSearch = vi.fn();
    render(
      <SearchBar label="Describe" placeholder="" buttonLabel="Find people" onSearch={onSearch} />,
    );
    fireEvent.change(screen.getByRole("searchbox", { name: "Describe" }), {
      target: { value: "  React in Colombo " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Find people" }));
    expect(onSearch).toHaveBeenCalledWith("React in Colombo");
  });
});

describe("TextField", () => {
  it("connects the hint and error to the input", () => {
    render(<TextField label="Email" required hint="For signing in." error="Add an email." />);
    const input = screen.getByRole("textbox", { name: "Email" });
    const ids = input.getAttribute("aria-describedby")!.split(" ");
    const described = ids.map((id) => document.getElementById(id)?.textContent);
    expect(described).toEqual(["For signing in.", "Add an email."]);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("says when a field is optional", () => {
    render(<TextField label="Phone" />);
    expect(screen.getByRole("textbox", { name: "Phone (optional)" })).toBeTruthy();
  });
});

describe("Switch", () => {
  it("reports the new setting", () => {
    const onChange = vi.fn();
    render(<Switch label="Remote" checked={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole("switch", { name: "Remote" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("StageTracker", () => {
  it("marks the current step", () => {
    render(<StageTracker status="interview" />);
    expect(document.querySelector("[aria-current=step]")?.textContent).toBe("Interview");
  });

  it("shows no steps once an application has ended", () => {
    render(<StageTracker status="rejected" />);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.getByText("This application was rejected.")).toBeTruthy();
  });
});

describe("AppHeader", () => {
  it("opens the phone menu, then closes it with Escape and returns to the button", () => {
    render(
      <MemoryRouter>
        <AppHeader label="Recruiter" items={[{ label: "Messages", to: "/messages" }]} />
      </MemoryRouter>,
    );
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(screen.getByRole("link", { name: "Messages" }), { key: "Escape" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});
