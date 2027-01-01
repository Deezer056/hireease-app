import { useState } from "react";
import kavin from "../../assets/people/kavin.jpg";
import laptop from "../../assets/people/laptop.jpg";
import phone from "../../assets/people/phone.jpg";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { useSeen } from "../../components/motion/useSeen";
import { cn } from "../../lib/cn";

type Who = "recruiter" | "candidate";

const talk: [Who, string][] = [
  [
    "recruiter",
    "Hi Kavin, your React work fits. Could you come to our Colombo office twice a week?",
  ],
  ["candidate", "Yes. Dehiwala is close, so two days works well for me."],
  ["recruiter", "Great. Are you free on Thursday at 10?"],
];

export function Conversation() {
  const [as, setAs] = useState<Who>("recruiter");
  const [ref, seen] = useSeen<HTMLDivElement>();
  const scene = useScrollProgress<HTMLElement>({ from: 0.95, to: 0.05 });

  return (
    <section ref={scene} className="talk on-dark bg-deep text-white">
      <div className="talk-words px-gutter">
        <div className="grid-12">
          <div className="col-span-full desk:col-span-5">
            <h2 className="text-[clamp(2.566rem,4.9vw,5.202rem)] leading-none font-semibold tracking-[-0.045em]">
              Start with the one thing that’s missing.
            </h2>
            <p className="mt-5 max-w-[34ch] text-lead">
              Both people see the same gap, so nobody has to guess what to ask.
            </p>
            <div
              role="group"
              aria-label="See the chat as"
              className="view-switch relative mt-7 inline-grid grid-cols-2 rounded-search border-[1.5px] border-white p-1"
              data-as={as}
            >
              {(["recruiter", "candidate"] as const).map((who) => (
                <button
                  key={who}
                  type="button"
                  aria-pressed={as === who}
                  onClick={() => setAs(who)}
                  className="relative z-1 min-h-11 rounded-control px-4.5 font-semibold transition-colors duration-[200ms] aria-pressed:text-ink"
                >
                  {who === "recruiter" ? "Recruiter" : "Kavin"}
                </button>
              ))}
            </div>
            <p className="mt-5 text-small">Sample conversation</p>
          </div>
        </div>
      </div>
      <div className="talk-scenes">
        <div ref={ref} className={cn("scene laptop", as !== "recruiter" && "away")}>
          <div className="shot">
            <img
              src={laptop}
              width={2048}
              height={1152}
              loading="lazy"
              alt="A recruiter’s hands on a laptop at a studio table"
            />
            <Chat as="recruiter" on={seen && as === "recruiter"} />
          </div>
        </div>
        <div className={cn("scene mobile", as !== "candidate" && "away")}>
          <div className="shot">
            <img
              src={phone}
              width={2048}
              height={1152}
              loading="lazy"
              alt="Kavin’s hand holding a phone in the garden studio"
            />
            <Chat as="candidate" on={seen && as === "candidate"} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Chat({ as, on }: { as: Who; on: boolean }) {
  return (
    <div className="chat">
      <div className="chat-top">
        {as === "recruiter" && <img src={kavin} width={400} height={500} alt="" />}
        <strong>{as === "recruiter" ? "Kavin Selvarajah" : "Travel booking team"}</strong>
      </div>
      <div className="thread" data-on={on}>
        {talk.map(([who, text], i) => (
          <p
            key={text}
            className={who === as ? "mine" : undefined}
            style={{ transitionDelay: on ? `${[200, 720, 1120][i]}ms` : "0ms" }}
          >
            {text}
          </p>
        ))}
      </div>
      <div className="chat-reply" aria-hidden="true">
        {as === "recruiter" ? "Message Kavin" : "Message"}
      </div>
    </div>
  );
}
