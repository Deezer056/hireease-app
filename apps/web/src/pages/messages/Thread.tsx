import { messageTextSchema, type UserRole } from "@hireease/shared";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { scrollToElement } from "../../components/motion/smoothScroll";
import { beat } from "../../components/motion/useSeen";
import { HeroPhoto, HeroTitle, PageHero } from "../../components/page/PageHero";
import { Button } from "../../components/ui/Button";
import { cn } from "../../lib/cn";
import { firstName, formatDay, formatTime } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";
import type { Conversation, Message } from "./MessagesPage";

type ThreadProps = {
  side: UserRole;
  conversation: Conversation;
  /** True when someone picked it, and not when it only comes first in the list. */
  chosen: boolean;
  listAddress: string;
  onSend: (text: string) => Promise<void>;
  onRead: () => void;
  className?: string;
};

/** A message that has not arrived yet. It stays on the page, so nothing typed is ever lost. */
type Waiting = { key: number; text: string; failed: boolean };

const INTRO_MS = 1100;
const isLaptop = () => matchMedia("(min-width: 54rem)").matches;

export function Thread(props: ThreadProps) {
  const { side, conversation, chosen, listAddress, onSend, onRead, className } = props;
  const { name, photo, job, messages, gaps, unread, applicantId } = conversation;
  const sibling = useSiblingPath();
  const [waiting, setWaiting] = useState<Waiting[]>([]);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState<string>();
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const nextKey = useRef(0);
  const shown = messages.length + waiting.length;
  const visible = chosen || (typeof matchMedia === "function" && isLaptop());
  const short = side === "recruiter" ? firstName(name) : name;

  const read = useRef(onRead);
  useEffect(() => {
    read.current = onRead;
  });
  useEffect(() => {
    if (visible && unread > 0) read.current();
  }, [visible, unread]);

  // Someone picked from the list goes straight to the newest message. The first one shows who it
  // is, then glides down, unless the reader has already started to scroll.
  useEffect(() => {
    if (!visible) return;
    if (chosen) {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      return;
    }
    const intro = setTimeout(() => {
      if (window.scrollY === 0 && end.current) scrollToElement(end.current);
    }, INTRO_MS);
    return () => clearTimeout(intro);
  }, [visible, chosen]);

  // Runs again when a message arrives, because a new day adds a heading above it.
  const before = useRef({ shown, arrived: messages.length });
  useEffect(() => {
    const grew = shown > before.current.shown || messages.length > before.current.arrived;
    if (grew && end.current) scrollToElement(end.current);
    before.current = { shown, arrived: messages.length };
  }, [shown, messages.length]);

  async function deliver(message: Waiting) {
    try {
      await onSend(message.text);
      setWaiting((list) => list.filter((one) => one.key !== message.key));
    } catch {
      setWaiting((list) =>
        list.map((one) => (one.key === message.key ? { ...one, failed: true } : one)),
      );
    }
  }

  function send(event?: FormEvent) {
    event?.preventDefault();
    const parsed = messageTextSchema.safeParse(text);
    if (!parsed.success) {
      setProblem(parsed.error.issues[0]?.message);
      input.current?.focus();
      return;
    }
    const message = { key: nextKey.current++, text: parsed.data, failed: false };
    setWaiting((list) => [...list, message]);
    setText("");
    input.current?.focus();
    void deliver(message);
  }

  function retry(message: Waiting) {
    setWaiting((list) =>
      list.map((one) => (one.key === message.key ? { ...one, failed: false } : one)),
    );
    void deliver(message);
  }

  // Enter sends. Shift and Enter starts a new line, and so does Enter while an accent is composed.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  const days = byDay(messages);
  const lastMine = messages.findLast((one) => one.mine);
  const starters = messages.some((one) => one.mine) || waiting.length > 0 ? [] : gaps.slice(0, 2);
  const about =
    side === "candidate"
      ? sibling("applications")
      : sibling(`jobs/${job.id}/applicants`) + (applicantId ? `?person=${applicantId}` : "");

  return (
    <section
      aria-label={`Conversation with ${name}`}
      className={cn("flex min-h-svh min-w-0 flex-col", className)}
    >
      <div className="thread-top">
        <PageHero to={-0.3} className="thread-hero">
          <HeroPhoto
            name={name}
            src={photo ?? (side === "candidate" ? meeting : null)}
            className="thread-photo absolute! top-0 right-0 -z-20 h-full w-[32%]! rounded-none! object-[50%_18%] desk:w-[40%]!"
          />
          <Link
            to={listAddress}
            className="thread-back pressable absolute top-5 right-gutter z-10 inline-flex min-h-11 items-center rounded-control border-[1.5px] border-white bg-deep px-3.5 font-semibold desk:hidden"
          >
            All messages
          </Link>
          <p className="thread-about relative max-w-[46%] font-semibold desk:max-w-[58%]">
            <Link to={about} className="underline-grow line-clamp-2 py-0.5">
              About {job.title}
            </Link>
          </p>
          <HeroTitle
            as="h2"
            quick={chosen}
            lines={name.split(" ")}
            className={cn(
              "thread-title max-w-[62%] desk:max-w-[58%]",
              name.length > 26 && "thread-long",
            )}
          />
        </PageHero>
      </div>

      <div className="flex flex-1 flex-col justify-end px-gutter pt-10 pb-6">
        <div role="log" aria-label={`Messages with ${name}`}>
          {shown === 0 && (
            <p className="max-w-[40ch] text-page text-balance">
              Start with the one thing that’s missing.
            </p>
          )}
          {days.map(([day, list]) => (
            <div key={day} className="mb-8">
              <h3 className="mb-4 text-center font-semibold text-ink-soft">{formatDay(day)}</h3>
              <ul className="grid gap-2">
                {list.map((message, i) => (
                  <Bubble
                    key={message.id}
                    {...message}
                    order={i}
                    with={short}
                    state={message !== lastMine ? undefined : message.read ? "Read" : "Sent"}
                  />
                ))}
              </ul>
            </div>
          ))}
          {waiting.length > 0 && (
            <ul className="grid gap-2">
              {waiting.map((message) => (
                <li key={message.key} className="grid justify-items-end">
                  <p className={cn(bubble, "rise-quick bg-teal text-white opacity-80")}>
                    {message.text}
                  </p>
                  {message.failed ? (
                    <p role="alert" className="mt-1.5 font-semibold text-problem">
                      Not sent.{" "}
                      <button
                        type="button"
                        onClick={() => retry(message)}
                        className="py-1.5 underline underline-offset-4"
                      >
                        Try again
                      </button>
                    </p>
                  ) : (
                    <p className="mt-1.5 text-small text-ink-soft">Sending…</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div ref={end} />
      </div>

      <form
        noValidate
        onSubmit={send}
        className="sticky bottom-0 z-10 border-t border-line bg-white px-gutter py-3"
      >
        {starters.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {starters.map((gap) => (
              <button
                key={gap}
                type="button"
                onClick={() => {
                  setText(starter[side](gap));
                  setProblem(undefined);
                  input.current?.focus();
                }}
                className="pressable min-h-11 rounded-control border-[1.5px] border-line px-3.5 text-left font-semibold hover:border-teal"
              >
                Ask about: {gap}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2.5">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Message {short}</span>
            <textarea
              ref={input}
              rows={1}
              value={text}
              enterKeyHint="send"
              placeholder={`Message ${short}`}
              aria-invalid={problem ? true : undefined}
              aria-describedby={problem ? "message-problem" : undefined}
              onKeyDown={onKeyDown}
              onChange={(event) => {
                setText(event.target.value);
                setProblem(undefined);
              }}
              className="block field-sizing-content max-h-44 min-h-12 w-full resize-none rounded-control border-[1.5px] border-ink-soft px-3.5 py-2.5 placeholder:truncate aria-invalid:border-problem"
            />
          </label>
          <Button type="submit">Send</Button>
        </div>
        {problem && (
          <p id="message-problem" role="alert" className="mt-1.5 font-semibold text-problem">
            {problem}
          </p>
        )}
      </form>
    </section>
  );
}

function byDay(messages: Message[]) {
  const days = new Map<string, Message[]>();
  for (const message of messages) {
    const day = new Date(message.sentAt).toDateString();
    days.set(day, [...(days.get(day) ?? []), message]);
  }
  return [...days];
}

const starter: Record<UserRole, (gap: string) => string> = {
  recruiter: (gap) => `This job asks for “${gap}”. Could you tell me more about that?`,
  candidate: (gap) => `I see the job asks for “${gap}”. Could we talk about that?`,
};

const bubble =
  "w-fit max-w-[min(34rem,86%)] rounded-panel px-4.5 py-2.5 text-lead wrap-anywhere whitespace-pre-wrap";

type BubbleProps = Message & { order: number; with: string; state?: "Sent" | "Read" };

function Bubble({ mine, text, sentAt, order, with: other, state }: BubbleProps) {
  return (
    <li
      className={cn("rise-quick grid", mine && "justify-items-end")}
      style={beat(order, { start: 120, gap: 60, most: 360 })}
    >
      <span className="sr-only">{mine ? "You" : other}:</span>
      <p className={cn(bubble, mine ? "bg-teal text-white" : "bg-mist")}>{text}</p>
      <p className="mt-1 text-small text-ink-soft">
        <time dateTime={sentAt}>{formatTime(sentAt)}</time>
        {state && `. ${state}`}
      </p>
    </li>
  );
}
