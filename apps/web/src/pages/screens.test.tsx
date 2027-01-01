import type { CandidateProfile } from "@hireease/shared";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "../lib/api";
import { SignInPage } from "./auth/SignInPage";
import { SignUpPage } from "./auth/SignUpPage";
import { addSkills } from "../components/hiring/addSkills";
import { CandidateDashboard } from "./candidate/CandidateDashboard";
import { ProfilePage, type ProfileActions } from "./candidate/ProfilePage";
import { applications, fullProfile, newProfile } from "./design/samples";

// jsdom does not open dialogs itself.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
});
afterEach(cleanup);

const show = (page: ReactElement) => render(<MemoryRouter>{page}</MemoryRouter>);
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

describe("Sign up", () => {
  it("explains each empty field and goes to the first", () => {
    const send = vi.fn();
    show(<SignUpPage onSignUp={send} />);
    press("Create account");
    expect(screen.getByText("Add your name.")).toBeTruthy();
    expect(screen.getByText("Add your email.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Full name"));
    expect(send).not.toHaveBeenCalled();
  });

  it("sends the chosen role once, even when pressed twice", async () => {
    const send = vi.fn(() => new Promise<void>(() => {}));
    show(<SignUpPage onSignUp={send} />);
    fireEvent.click(screen.getByRole("radio", { name: "I am hiring" }));
    type("Full name", " Nimesha ");
    type("Work email", "Nimesha@Example.com");
    type("Password", "long enough");
    const form = screen.getByLabelText("Password").closest("form")!;
    fireEvent.submit(form);
    fireEvent.submit(form);
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith({
      role: "recruiter",
      name: "Nimesha",
      email: "nimesha@example.com",
      password: "long enough",
    });
    expect(await screen.findByRole("button", { name: "Creating your account…" })).toBeTruthy();
  });

  it("puts a taken email next to the email", async () => {
    show(<SignUpPage onSignUp={() => Promise.reject(new ApiRequestError(409, "x"))} />);
    type("Full name", "Kavin");
    type("Email", "kavin@example.com");
    type("Password", "long enough");
    press("Create account");
    await screen.findByText("This email already has an account. Sign in instead.");
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
  });
});

describe("Sign in", () => {
  it("does not say which of the two was wrong, and keeps the email", async () => {
    show(
      <SignInPage
        onSignIn={() => Promise.reject(new ApiRequestError(401, "x"))}
        onDemo={vi.fn()}
      />,
    );
    type("Email", "kavin@example.com");
    type("Password", "wrong");
    press("Sign in");
    expect((await screen.findByRole("alert")).textContent).toContain("do not match");
    expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("kavin@example.com");
  });
});

describe("Candidate dashboard", () => {
  const page = (onWithdraw: (id: string) => Promise<void>) => (
    <CandidateDashboard
      applications={applications}
      suggestions={[]}
      visibility="private"
      profileNeeds={[]}
      onWithdraw={onWithdraw}
    />
  );

  it("asks before withdrawing", async () => {
    const withdraw = vi.fn(() => Promise.resolve());
    show(page(withdraw));
    press("Withdraw from Node.js developer");
    expect(withdraw).not.toHaveBeenCalled();
    press("Withdraw");
    await screen.findByText("You withdrew from Node.js developer.");
    expect(withdraw).toHaveBeenCalledExactlyOnceWith("a4");
  });

  it("says the application still stands when withdrawing fails", async () => {
    show(page(() => Promise.reject(new Error("offline"))));
    press("Withdraw from Node.js developer");
    press("Withdraw");
    expect((await screen.findByRole("alert")).textContent).toContain("You are still in.");
  });
});

describe("Profile", () => {
  const actions = (over: Partial<ProfileActions> = {}): ProfileActions => {
    const ok = () => Promise.resolve();
    return {
      save: ok,
      setVisibility: ok,
      uploadPhoto: ok,
      removePhoto: ok,
      uploadCv: ok,
      removeCv: ok,
      ...over,
    };
  };
  const page = (profile: CandidateProfile, over?: Partial<ProfileActions>) => (
    <ProfilePage
      profile={profile}
      visibility="private"
      photo={null}
      cv={null}
      actions={actions(over)}
    />
  );

  it("will not make an empty profile public", () => {
    const setVisibility = vi.fn();
    show(page(newProfile, { setVisibility }));
    fireEvent.click(screen.getByRole("radio", { name: "Open to Work" }));
    expect(setVisibility).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe(
      "Add what you do, your city and at least one skill and save, then choose Open to Work.",
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Private" }).checked).toBe(true);
  });

  it("keeps what was typed when saving fails", async () => {
    show(page(fullProfile, { save: () => Promise.reject(new Error("offline")) }));
    type("City", "Galle");
    press("Save profile");
    await screen.findByText("Not saved. Check your connection and try again.");
    expect(screen.getByLabelText<HTMLInputElement>("City").value).toBe("Galle");
  });

  it("adds a job, newest first, and saves it", async () => {
    const save = vi.fn<ProfileActions["save"]>(() => Promise.resolve());
    show(page(fullProfile, { save }));
    press("Add a job");
    type("Job title", "Intern");
    type("Company", "Phone shop");
    type("Start year", "2020");
    type("End year", "2019");
    press("Add this job");
    expect(screen.getByText("This is before the start year.")).toBeTruthy();
    type("End year", "2021");
    press("Add this job");
    press("Save profile");
    await waitFor(() => expect(save).toHaveBeenCalled());
    expect(save.mock.calls[0]![0].experience.map((job) => job.title)).toEqual([
      "Full-stack developer",
      "Junior web developer",
      "Intern",
    ]);
  });

  it("refuses a CV that is not a PDF", () => {
    const uploadCv = vi.fn();
    show(page(fullProfile, { uploadCv }));
    fireEvent.change(screen.getByLabelText("Choose a CV"), {
      target: { files: [new File(["x"], "cv.docx", { type: "application/msword" })] },
    });
    expect(uploadCv).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("Choose a PDF.");
  });
});

describe("addSkills", () => {
  it("splits on commas and skips repeats in any capitals", () => {
    expect(addSkills(["React"], "react, Node.js ,, node.js,  CSS")).toEqual({
      skills: ["React", "Node.js", "CSS"],
    });
    expect(addSkills(["React"], "REACT").error).toBe("That skill is already in your list.");
    expect(addSkills([], " , ").error).toBe("Type a skill first.");
  });
});
