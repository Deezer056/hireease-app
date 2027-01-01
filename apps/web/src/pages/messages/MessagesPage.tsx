import type { UserRole } from "@hireease/shared";
import { Link, useSearchParams } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { Portrait } from "../../components/hiring/Portrait";
import { beat } from "../../components/motion/useSeen";
import { HeroLoading, HeroTitle, PhotoHero } from "../../components/page/PageHero";
import { ButtonLink } from "../../components/ui/Button";
import { LoadingArea, Skeleton } from "../../components/ui/Feedback";
import { cn } from "../../lib/cn";
import { formatDay } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { Thread } from "./Thread";

export type Message = {
  id: string;
  mine: boolean;
  text: string;
  sentAt: string;
  /** Whether the other person has opened it. Only matters for your own. */
  read: boolean;
};

export type Conversation = {
  id: string;
  /** A candidate's name, or the company for a candidate. */
  name: string;
  photo: string | null;
  job: { id: string; title: string };
  /** Only when the candidate applied. */
  applicantId: string | null;
  /** What the job asks for and the candidate does not have. */
  gaps: string[];
  messages: Message[];
  unread: number;
};

type MessagesPageProps = {
  side: UserRole;
  /** Newest first. */
  conversations: Conversation[];
  onSend: (conversationId: string, text: string) => Promise<void>;
  /** Called when a conversation with new messages is opened. */
  onRead: (conversationId: string) => void;
};

export function MessagesPage({ side, conversations, onSend, onRead }: MessagesPageProps) {
  const [params] = useSearchParams();
  // The address holds the conversation, so Back on a phone returns to the list.
  const chosen = conversations.find((one) => one.id === params.get("with"));
  const open = chosen ?? conversations[0];
  if (!open) return <NoMessages side={side} />;

  const addressOf = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set("with", id);
    else next.delete("with");
    return `?${next}`;
  };

  return (
    <main className="desk:grid desk:grid-cols-12">
      <div
        className={cn(
          "on-dark bg-deep px-gutter pt-6 pb-10 text-white max-desk:min-h-[70svh] desk:sticky desk:top-0 desk:col-span-4 desk:h-svh desk:self-start desk:overflow-y-auto desk:pr-0 desk:pt-8",
          chosen && "max-desk:hidden",
        )}
      >
        <h1 className="text-section">Messages</h1>
        <nav aria-label="Conversations" className="mt-6 desk:mt-8">
          <ul className="border-b border-white/25">
            {conversations.map((one, i) => {
              const last = one.messages.at(-1);
              return (
                <li
                  key={one.id}
                  className="rise-quick border-t border-white/25"
                  style={beat(i, { gap: 45, most: 240 })}
                >
                  <Link
                    to={addressOf(one.id)}
                    aria-current={one === open ? "true" : undefined}
                    className={cn(
                      "person-row grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-x-4 py-3 desk:pr-4 desk:-outline-offset-3",
                      one === open && "desk:[--in:1]",
                    )}
                  >
                    <Portrait name={one.name} photo={one.photo} className="aspect-square" />
                    <span className="min-w-0">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-semibold">{one.name}</span>
                        {last && (
                          <span className="shrink-0 text-small">{formatDay(last.sentAt)}</span>
                        )}
                      </span>
                      <span className="block truncate text-small">{one.job.title}</span>
                      <span className="flex items-center justify-between gap-3 text-small">
                        <span className={cn("truncate", one.unread > 0 && "font-semibold")}>
                          {last ? `${last.mine ? "You: " : ""}${last.text}` : "No messages yet"}
                        </span>
                        {one.unread > 0 && (
                          <span className="shrink-0 rounded-full bg-coral px-2.5 font-semibold text-deep">
                            {one.unread} new
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <Thread
        key={open.id}
        side={side}
        conversation={open}
        chosen={chosen === open}
        listAddress={addressOf(null)}
        onSend={(text) => onSend(open.id, text)}
        onRead={() => onRead(open.id)}
        className={cn("desk:col-span-8", !chosen && "max-desk:hidden")}
      />
    </main>
  );
}

function NoMessages({ side }: { side: UserRole }) {
  const sibling = useSiblingPath();
  const hiring = side === "recruiter";
  return (
    <main>
      <PhotoHero
        top={<h1 className="text-heading">Messages</h1>}
        title={<HeroTitle as="h2" lines={["No messages", "yet"]} />}
        photo={meeting}
        focus="object-[50%_45%]"
      >
        <p className="text-lead">
          {hiring
            ? "Write to someone who applied, or to someone you found. The conversation stays here."
            : "When a company writes to you, the conversation starts here."}
        </p>
        <ButtonLink to={sibling(hiring ? "find-people" : "jobs")} className="mt-6">
          {hiring ? "Find people" : "Find jobs"}
        </ButtonLink>
      </PhotoHero>
    </main>
  );
}

export function MessagesLoading() {
  return (
    <main>
      <HeroLoading title="Messages" />
      <LoadingArea label="Loading your messages">
        <div className="grid gap-4 px-gutter py-12">
          {["w-3/5", "ml-auto w-2/5", "w-1/2"].map((width) => (
            <Skeleton key={width} className={`h-16 ${width}`} />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
