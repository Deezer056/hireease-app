import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { JobPage } from "./candidate/JobPage";
import { OfferPage } from "./candidate/OfferPage";
import { CompanyFormPage } from "./company/CompanyFormPage";
import { CompanyPage } from "./company/CompanyPage";
import { findCompany, findJob, offer, travelCompany } from "./design/detailSamples";

// jsdom has neither dialogs nor scrolling.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
  window.scrollTo = vi.fn() as typeof window.scrollTo;
});
afterEach(cleanup);

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const linkTo = (name: string | RegExp) => screen.getByRole("link", { name }).getAttribute("href");
const at = (path: string, page: React.ReactNode) =>
  render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>);

describe("Job details", () => {
  type Props = Parameters<typeof JobPage>[0];
  const show = (props: Partial<Props> = {}) =>
    at(
      "/c/jobs/j2",
      <JobPage
        job={findJob("j2")}
        application={null}
        profileNeeds={[]}
        onApply={() => Promise.resolve()}
        {...props}
      />,
    );

  it("names what is missing and still lets someone apply", async () => {
    const onApply = vi.fn(() => Promise.resolve());
    show({ onApply });
    expect(screen.getByRole("heading", { level: 1, name: "Product engineer" })).toBeTruthy();
    expect(screen.getByText(/^Missing: In Kurunegala\./)).toBeTruthy();
    press("Apply for Product engineer");
    await screen.findByText(/Your application is sent/);
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it("shows the application instead of a second Apply", () => {
    show({ application: { id: "a1", status: "offer", changedOn: "2026-12-28" } });
    expect(screen.queryByRole("button", { name: /^Apply/ })).toBeNull();
    expect(linkTo("Read the offer")).toBe("/c/offers/a1");
  });

  it("cannot be applied for once it is closed", () => {
    show({ job: { ...findJob("j2"), open: false } });
    expect(screen.queryByRole("button", { name: /^Apply/ })).toBeNull();
    expect(linkTo("Find other jobs")).toBe("/c/jobs");
  });
});

describe("Offer", () => {
  const show = (props: Partial<Parameters<typeof OfferPage>[0]> = {}) =>
    at("/c/offers/a1", <OfferPage offer={offer} onAnswer={() => Promise.resolve()} {...props} />);

  it("compares the salary with the job post", () => {
    show();
    expect(screen.getByText("The job post said LKR 280,000 a month.")).toBeTruthy();
  });

  it("asks again before accepting", async () => {
    const onAnswer = vi.fn(() => Promise.resolve());
    show({ onAnswer });
    press("Accept");
    expect(onAnswer).not.toHaveBeenCalled();
    press("Accept offer");
    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith("accepted"));
  });

  it("keeps the question open when the answer does not arrive", async () => {
    show({ onAnswer: () => Promise.reject(new Error("offline")) });
    press("Say no");
    const dialog = screen.getByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Say no" }));
    expect(await within(dialog).findByText(/Your answer was not sent/)).toBeTruthy();
  });

  it("cannot be answered twice", () => {
    show({ offer: { ...offer, status: "accepted" } });
    expect(screen.getByRole("heading", { name: "You got the job" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^(Accept|Say no)$/ })).toBeNull();
  });
});

describe("Company", () => {
  const actions = () => ({
    save: vi.fn(() => Promise.resolve()),
    uploadLogo: vi.fn(() => Promise.resolve()),
    removeLogo: vi.fn(() => Promise.resolve()),
  });
  const type = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("is added with a name, and completes the web address", async () => {
    const act = actions();
    at("/r/company", <CompanyFormPage company={null} logo={null} actions={act} />);
    press("Add company");
    expect(screen.getByText("Add your company’s name.")).toBeTruthy();
    type(/Company name/, " Farm shop ");
    type(/Website/, "example.com");
    press("Add company");
    await waitFor(() =>
      expect(act.save).toHaveBeenCalledWith({
        name: "Farm shop",
        website: "https://example.com",
        description: "",
      }),
    );
  });

  it("links to its public page and keeps changes that were not saved", async () => {
    const act = { ...actions(), save: () => Promise.reject(new Error("offline")) };
    at("/r/company", <CompanyFormPage company={travelCompany} logo={null} actions={act} />);
    expect(linkTo("See the public page")).toBe("/r/companies/travel-booking-team");
    type(/Company name/, "New name");
    press("Save company");
    await screen.findByText(/^Not saved/);
    expect(screen.getByLabelText<HTMLInputElement>(/Company name/).value).toBe("New name");
  });

  it("compares jobs only for a signed-in candidate", () => {
    const found = findCompany("travel-booking-team");
    at("/c/companies/x", <CompanyPage {...found} />);
    expect(screen.getByText(/You meet/)).toBeTruthy();
    expect(linkTo("React developer")).toBe("/c/jobs/aj1");
    cleanup();
    const jobs = found.jobs.map((job) => ({ ...job, fit: null }));
    at("/c/companies/x", <CompanyPage {...found} jobs={jobs} />);
    expect(screen.queryByText(/You meet/)).toBeNull();
  });
});
