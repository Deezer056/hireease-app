import meeting from "../../assets/people/meeting.jpg";
import { cn } from "../../lib/cn";
import { goTo } from "./goTo";

/** The opening photo, parted again. The side you point at takes more of the page. */
export function Closing() {
  return (
    <section className="on-dark bg-deep text-white">
      <h2 className="px-gutter pt-[clamp(5rem,9vw,9rem)] pb-[clamp(2.5rem,5vw,5rem)] text-section">
        Which side are you on today?
      </h2>
      <div className="sides">
        <Choice side="people" label="I’m hiring" />
        <Choice side="jobs" label="I’m looking for work" />
      </div>
    </section>
  );
}

function Choice({ side, label }: { side: "people" | "jobs"; label: string }) {
  return (
    <button type="button" onClick={() => goTo(side)} className="side text-left">
      <img
        src={meeting}
        width={2048}
        height={1152}
        loading="lazy"
        alt=""
        className={cn(side === "people" ? "side-hers" : "side-his")}
      />
      <span className="side-label text-page">{label}</span>
    </button>
  );
}
