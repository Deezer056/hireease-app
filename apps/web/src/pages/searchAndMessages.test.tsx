import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { FindJobsPage } from "./candidate/FindJobsPage";
import { candidateTalks, findJobs, findPeople, recruiterTalks } from "./design/searchSamples";
import { MessagesPage } from "./messages/MessagesPage";
import { FindPeoplePage } from "./recruiter/FindPeoplePage";

// jsdom has neither dialogs, scrolling nor a window size to ask about.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
  window.matchMedia ??= () => ({ matches: true }) as MediaQueryList;
  window.scrollTo = vi.fn() as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(cleanup);

const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const at = (path: string, page: React.ReactNode) =>
  render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>);

describe("Find people", () => {
  type Props = Parameters<typeof FindPeoplePage>[0];
  const show = (path: string, props: Partial<Props> = {}) =>
    at(
      path,
      <FindPeoplePage
        openJobs={[{ id: "r1", title: "React developer" }]}
        search={(text) => Promise.resolve(findPeople(text))}
        onMessage={() => Promise.resolve()}
        {...props}
      />,
    );

  it("runs an example and puts the closest person first, with the reasons open", async () => {
    show("/r/find-people");
    press(/^React developer in Colombo/);
    await screen.findByRole("heading", { name: "Who fits, and why" });
    const first = screen.getAllByRole("button", { expanded: true });
    expect(first.map((button) => button.textContent)).toEqual(["Tharushi Fernando"]);
  });

  it("writes to someone about a job", async () => {
    const onMessage = vi.fn(() => Promise.resolve());
    show("/r/find-people?q=React", { onMessage });
    await screen.findByRole("heading", { name: "Who fits, and why" });
    fireEvent.click(screen.getAllByRole("button", { name: /^Message / })[0]!);
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("button", { name: "Send message" }));
    expect(onMessage).not.toHaveBeenCalled();
    fireEvent.change(dialog.getByLabelText(/Your message/), { target: { value: " Hello " } });
    fireEvent.click(dialog.getByRole("button", { name: "Send message" }));
    await screen.findByText(/Your message is sent/);
    expect(onMessage).toHaveBeenCalledWith("p1", { jobId: "r1", text: "Hello" });
  });

  it("says when nobody fits, and when the AI is away", async () => {
    show("/r/find-people?q=someone+nice");
    expect(await screen.findByRole("heading", { name: "Nobody fits yet" })).toBeTruthy();
    cleanup();
    show("/r/find-people?q=React", {
      search: (text) => Promise.resolve({ ...findPeople(text), simple: true }),
    });
    expect(await screen.findByText(/only compared your words/)).toBeTruthy();
  });

  it("can try a failed search again", async () => {
    const search = vi
      .fn<Props["search"]>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockImplementation((text) => Promise.resolve(findPeople(text)));
    show("/r/find-people?q=React", { search });
    await screen.findByText("The search did not finish");
    press(/try again/i);
    expect(await screen.findByRole("heading", { name: "Who fits, and why" })).toBeTruthy();
  });

  it("drops an answer that arrives after a newer search", async () => {
    let late: (found: ReturnType<typeof findPeople>) => void = () => undefined;
    const search = vi
      .fn<Props["search"]>()
      .mockImplementationOnce(() => new Promise((resolve) => (late = resolve)))
      .mockImplementation((text) => Promise.resolve(findPeople(text)));
    at(
      "/r/find-people?q=React",
      <>
        <Link to="?q=Vue+in+Kandy">Newer</Link>
        <FindPeoplePage openJobs={[]} search={search} onMessage={() => Promise.resolve()} />
      </>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Newer" }));
    await screen.findByRole("heading", { name: "Who fits, and why" });
    late(findPeople("React in Colombo"));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.getByRole("button", { expanded: true }).textContent).toBe("Imran Cader");
  });
});

describe("Find jobs", () => {
  type Props = Parameters<typeof FindJobsPage>[0];
  const show = (props: Partial<Props> = {}) =>
    at(
      "/c/jobs?q=React+remote",
      <FindJobsPage
        aboutMe={null}
        profileNeeds={[]}
        search={(text) => Promise.resolve(findJobs(text, []))}
        onApply={() => Promise.resolve()}
        {...props}
      />,
    );

  it("applies once, then points to Applications", async () => {
    const onApply = vi.fn(() => Promise.resolve());
    show({ onApply });
    fireEvent.click((await screen.findAllByRole("button", { name: /^Apply for/ }))[0]!);
    expect(await screen.findByText(/Your application is sent/)).toBeTruthy();
    expect(onApply).toHaveBeenCalledTimes(1);
  });

  it("keeps the button when applying fails", async () => {
    show({ onApply: () => Promise.reject(new Error("offline")) });
    fireEvent.click((await screen.findAllByRole("button", { name: /^Apply for/ }))[0]!);
    expect(await screen.findByText(/Your application was not sent/)).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Apply for/ }).length).toBeGreaterThan(0);
  });

  it("asks for the missing profile parts before anyone can apply", async () => {
    show({ profileNeeds: ["your city"] });
    await screen.findByRole("heading", { name: "What fits, and why" });
    expect(screen.queryByRole("button", { name: /^Apply for/ })).toBeNull();
    expect(screen.getAllByText("your city").length).toBeGreaterThan(0);
  });
});

describe("Messages", () => {
  type Props = Parameters<typeof MessagesPage>[0];
  const show = (path: string, props: Partial<Props> = {}) =>
    at(
      path,
      <MessagesPage
        side="recruiter"
        conversations={recruiterTalks}
        onSend={() => Promise.resolve()}
        onRead={() => undefined}
        {...props}
      />,
    );
  const box = () => screen.getByRole<HTMLTextAreaElement>("textbox");

  it("opens the conversation in the address and marks it read", () => {
    const onRead = vi.fn();
    show("/r/messages?with=c1", { onRead });
    expect(screen.getByRole("region", { name: "Conversation with Kavin Selvarajah" })).toBeTruthy();
    expect(onRead).toHaveBeenCalledWith("c1");
  });

  it("sends with Enter, but not with Shift and Enter or when empty", async () => {
    const onSend = vi.fn(() => Promise.resolve());
    show("/r/messages?with=c1", { onSend });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(screen.getByRole("alert").textContent).toBe("Write a message first.");
    fireEvent.change(box(), { target: { value: "Hello" } });
    fireEvent.keyDown(box(), { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    fireEvent.keyDown(box(), { key: "Enter" });
    await waitFor(() => expect(onSend).toHaveBeenCalledWith("c1", "Hello"));
    expect(box().value).toBe("");
  });

  it("keeps a message that failed, and sends it again", async () => {
    const onSend = vi
      .fn<Props["onSend"]>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue();
    show("/r/messages?with=c1", { onSend });
    fireEvent.change(box(), { target: { value: "Hello" } });
    press("Send");
    await screen.findByText(/Not sent/);
    press("Try again");
    await waitFor(() => expect(onSend).toHaveBeenCalledTimes(2));
  });

  it("starts an empty conversation with what is missing", () => {
    show("/r/messages?with=c2");
    press("Ask about: 3 years’ experience");
    expect(box().value).toContain("3 years’ experience");
  });

  it("sends each side somewhere useful when there are no messages", () => {
    show("/r/messages", { conversations: [] });
    expect(screen.getByRole("link", { name: "Find people" }).getAttribute("href")).toBe(
      "/r/find-people",
    );
    cleanup();
    show("/c/messages", { conversations: [], side: "candidate" });
    expect(screen.getByRole("link", { name: "Find jobs" })).toBeTruthy();
    cleanup();
    show("/c/messages", { conversations: candidateTalks, side: "candidate" });
    expect(screen.getByRole("link", { name: "About React developer" }).getAttribute("href")).toBe(
      "/c/applications",
    );
  });
});
