import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { beat } from "../../components/motion/useSeen";
import { glide } from "../../components/motion/useScrollProgress";
import { stageAt } from "./BothSides";
import { LandingPage } from "./LandingPage";
import { findJobs, findPeople } from "./sampleSearch";

afterEach(cleanup);

// jsdom has no WebGL and no IntersectionObserver, so this is also the page on an old browser.
const show = () =>
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>,
  );

describe("Scroll progress", () => {
  it("stays between where it is and where it is going, even with a frame time that runs backwards", () => {
    expect(glide(0, 0.5, -8)).toBe(0);
    expect(glide(1, 0.5, -8)).toBe(1);
    expect(glide(0, 0.5, 16)).toBeGreaterThan(0);
    expect(glide(0, 0.5, 9000)).toBeLessThan(0.5);
    expect(glide(0.4999, 0.5, 16)).toBe(0.5);
  });

  it("always gives the board a stage", () => {
    expect([-0.01, 0, 0.5, 1, 1.01].map(stageAt)).toEqual([0, 0, 1, 2, 2]);
  });
});

describe("Landing page", () => {
  it("shows the photo and the heading without WebGL", () => {
    show();
    expect(
      screen.getByRole("heading", { level: 1, name: "One platform. Both sides see why." }),
    ).toBeTruthy();
    expect(screen.getByAltText(/hiring manager and a candidate/)).toBeTruthy();
  });

  it("keeps the example sentence readable", () => {
    show();
    expect(
      screen.getAllByText(
        (_, el) =>
          el?.tagName === "P" &&
          el.textContent === "I know React, have 3 years’ experience and want remote work",
      ),
    ).toHaveLength(1);
  });

  it("searches for people, and helps when it understands nothing", () => {
    show();
    const box = screen.getByLabelText("Describe the person you need");
    const search = (text: string) => {
      fireEvent.change(box, { target: { value: text } });
      fireEvent.submit(box);
    };
    search("Vue in Kandy");
    expect(screen.getAllByRole("heading", { level: 3 })[0]!.textContent).toBe("Imran Cader");
    search("someone nice");
    expect(screen.getByText(/Try naming a skill/)).toBeTruthy();
  });

  it("tells Kavin each time the recruiter moves the card", () => {
    show();
    const updates = () => {
      const card = screen.getByRole("heading", { name: "What Kavin sees" }).parentElement!;
      return within(card)
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    };
    expect(updates()).toEqual(["Your application has arrived."]);
    fireEvent.click(screen.getByRole("button", { name: "Move to interview" }));
    expect(updates()[0]).toBe("You’ve been invited to an interview.");
    fireEvent.click(screen.getByRole("button", { name: "Make an offer" }));
    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    expect(updates()).toHaveLength(1);
  });
});

describe("Sample search", () => {
  it("puts the best match first and names the gap", () => {
    const [first, second] = findPeople("React developer in Colombo with 3 years’ experience");
    expect(first).toMatchObject({ title: "Tharushi Fernando", met: 3, of: 3 });
    expect(second).toMatchObject({
      title: "Kavin Selvarajah",
      note: "Gap: Dehiwala, next to Colombo",
    });
    expect(findJobs("Vue")[0]!.title).toBe("Vue developer");
  });
});

it("staggers in shrinking gaps and stops growing", () => {
  const waits = [0, 1, 2, 3, 20].map((i) =>
    parseInt((beat(i) as Record<string, string>)["--beat"]!),
  );
  expect(waits[0]).toBe(0);
  expect(waits[2]! - waits[1]!).toBeLessThan(waits[1]!);
  expect(waits.every((wait) => wait <= 420)).toBe(true);
});
