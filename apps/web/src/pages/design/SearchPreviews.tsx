import type { UserRole } from "@hireease/shared";
import { useState } from "react";
import { FindJobsPage } from "../candidate/FindJobsPage";
import { MessagesLoading, MessagesPage } from "../messages/MessagesPage";
import { FindPeoplePage } from "../recruiter/FindPeoplePage";
import { DidNotLoad, offline, pretend } from "./pretend";
import { jobs } from "./recruiterSamples";
import {
  candidateTalks,
  findJobs,
  findPeople,
  longJobs,
  longPeople,
  longTalks,
  recruiterTalks,
} from "./searchSamples";

const openJobs = jobs
  .filter((job) => job.status === "open")
  .map(({ id, post }) => ({ id, title: post.title }));

export function FindPeoplePreview({ show }: { show: string }) {
  return (
    <FindPeoplePage
      openJobs={show === "no open jobs" ? [] : openJobs}
      search={async (text) => {
        await pretend(show, { "search fails": offline });
        const found = { ...findPeople(text), simple: show === "AI is away" };
        return show === "long names" ? longPeople(found) : found;
      }}
      onMessage={() => pretend(show, { "message fails": offline })}
    />
  );
}

export function FindJobsPreview({ show }: { show: string }) {
  const [applied, setApplied] = useState<string[]>([]);
  const empty = show === "empty profile";
  return (
    <FindJobsPage
      aboutMe={
        empty
          ? null
          : "I know React, TypeScript and Node, have 6 years’ experience, live in Dehiwala"
      }
      profileNeeds={empty ? ["what you do", "your city"] : []}
      search={async (text) => {
        await pretend(show, { "search fails": offline });
        const found = { ...findJobs(text, applied), simple: show === "AI is away" };
        return show === "long names" ? longJobs(found) : found;
      }}
      onApply={async (id) => {
        await pretend(show, { "apply fails": offline });
        setApplied((current) => [...current, id]);
      }}
    />
  );
}

export function MessagesPreview({ show, side }: { show: string; side: UserRole }) {
  const [talks, setTalks] = useState(() =>
    show === "no messages"
      ? []
      : show === "long names"
        ? longTalks
        : side === "recruiter"
          ? recruiterTalks
          : candidateTalks,
  );
  if (show === "loading") return <MessagesLoading />;
  if (show === "did not load") return <DidNotLoad title="Your messages did not load" />;
  const change = (id: string, next: (talk: (typeof talks)[number]) => (typeof talks)[number]) =>
    setTalks((list) => list.map((one) => (one.id === id ? next(one) : one)));
  return (
    <MessagesPage
      side={side}
      conversations={talks}
      onRead={(id) => change(id, (talk) => ({ ...talk, unread: 0 }))}
      onSend={async (id, text) => {
        await pretend(show, { "sending fails": offline });
        const message = {
          id: `new-${Date.now()}`,
          mine: true,
          text,
          sentAt: "2026-12-31T09:30",
          read: false,
        };
        change(id, (talk) => ({ ...talk, messages: [...talk.messages, message] }));
      }}
    />
  );
}
