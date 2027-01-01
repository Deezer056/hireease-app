import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { applicants, company, jobs, toDashboard } from "./design/recruiterSamples";
import { ApplicantsPage, type ApplicantActions } from "./recruiter/ApplicantsPage";
import { JobFormPage } from "./recruiter/JobFormPage";
import { RecruiterDashboard } from "./recruiter/RecruiterDashboard";

// jsdom has neither dialogs nor a window size to ask about.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
  window.matchMedia ??= () => ({ matches: true }) as MediaQueryList;
});
afterEach(cleanup);

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("Recruiter dashboard", () => {
  const show = (props = toDashboard(jobs, applicants)) =>
    render(
      <MemoryRouter initialEntries={["/r/hiring"]}>
        <RecruiterDashboard {...props} />
      </MemoryRouter>,
    );

  it("starts with the person who has waited longest", () => {
    show();
    expect(screen.getByRole("heading", { name: "3 people are waiting" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Start with Fathima" }).getAttribute("href")).toBe(
      "/r/jobs/r2/applicants?person=p7",
    );
  });

  it("offers to post the first job when there are none", () => {
    show({ jobs: [], waiting: [] });
    expect(screen.getByRole("heading", { name: "No jobs yet" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: "Post a job" })).toHaveLength(1);
  });
});

describe("Job form", () => {
  const show = (props: Partial<Parameters<typeof JobFormPage>[0]> = {}) => {
    const onSave = vi.fn(() => Promise.resolve());
    render(<JobFormPage job={null} status="draft" company={company} onSave={onSave} {...props} />);
    return onSave;
  };

  it("saves a draft with only a title, but explains what publishing needs", async () => {
    const onSave = show();
    type(/^Job title/, "React developer");
    press("Publish job");
    expect(screen.getByText("Add a city, or turn on remote work.")).toBeTruthy();
    expect(screen.getByText("Add at least one skill to match people on.")).toBeTruthy();
    expect(screen.getByText("Describe the work in a few sentences.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("City"));
    expect(onSave).not.toHaveBeenCalled();

    press("Save draft");
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ title: "React developer", salary: null, years: null }),
      "draft",
    );
  });

  it("reads a salary with commas and refuses words", async () => {
    const onSave = show({ job: jobs[0]!.post, status: "open" });
    type(/^Salary/, "a lot");
    press("Save changes");
    expect(screen.getByText("Use numbers only, such as 280000.")).toBeTruthy();
    type(/^Salary/, "300,000");
    press("Save changes");
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ salary: 300000 }), "open"),
    );
  });

  it("keeps what was typed when saving fails", async () => {
    show({ onSave: () => Promise.reject(new Error("offline")) });
    type(/^Job title/, "Designer");
    press("Save draft");
    await screen.findByText("Not saved. Check your connection and try again.");
    expect(screen.getByLabelText<HTMLInputElement>(/^Job title/).value).toBe("Designer");
  });
});

describe("Applicants", () => {
  const show = (person: string, over: Partial<ApplicantActions> = {}) => {
    const actions = {
      move: vi.fn(() => Promise.resolve()),
      offer: vi.fn(() => Promise.resolve()),
      reject: vi.fn(() => Promise.resolve()),
      ...over,
    };
    render(
      <MemoryRouter initialEntries={[`/r/jobs/r1/applicants${person && `?person=${person}`}`]}>
        <ApplicantsPage
          job={{ title: "React developer", status: "open", salary: 280000 }}
          applicants={applicants.filter((one) => one.jobId === "r1")}
          actions={actions}
        />
      </MemoryRouter>,
    );
    return actions;
  };

  it("lists the closest match first and ended applications last", () => {
    show("");
    const list = within(screen.getByRole("navigation", { name: "Applicants" }));
    const names = list.getAllByRole("link").map((link) => link.textContent);
    expect(names[0]).toContain("Kavin Selvarajah");
    expect(names.at(-1)).toContain("Imran Cader");
    press("Ended 2");
    expect(list.getAllByRole("link")).toHaveLength(2);
  });

  it("offers only the next step", () => {
    const { move } = show("p1");
    expect(screen.queryByRole("button", { name: "Make an offer" })).toBeNull();
    press("Start reviewing");
    press("Moving…");
    expect(move).toHaveBeenCalledTimes(1);
    expect(move).toHaveBeenCalledWith("p1", "under_review");
  });

  it("leaves a withdrawn application alone", () => {
    show("p6");
    expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Start reviewing" })).toBeNull();
  });

  it("sends an offer with the salary from the job and a start date", async () => {
    const { offer } = show("p2");
    press("Make an offer");
    press("Send offer");
    expect(screen.getByText("Choose a start date.")).toBeTruthy();
    type("Start date", "2099-02-01");
    press("Send offer");
    await waitFor(() =>
      expect(offer).toHaveBeenCalledWith("p2", {
        salary: 280000,
        startOn: "2099-02-01",
        message: "",
      }),
    );
  });

  it("asks before rejecting, and says when it did not work", async () => {
    show("p1", { reject: () => Promise.reject(new Error("offline")) });
    press("Reject");
    const dialog = within(screen.getByRole("dialog", { name: "Reject Tharushi?" }));
    fireEvent.click(dialog.getByRole("button", { name: "Reject" }));
    await dialog.findByText("Nothing was sent. Check your connection and try again.");
  });
});
