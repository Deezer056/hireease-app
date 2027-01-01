import { applicationStatusSchema, type ApplicationStatus } from "@hireease/shared";
import { useState, type ReactNode } from "react";
import { JobCard } from "../../components/hiring/JobCard";
import { MatchTable } from "../../components/hiring/MatchTable";
import { PersonCard } from "../../components/hiring/PersonCard";
import { StageTracker } from "../../components/hiring/StageTracker";
import { statusLabels } from "../../components/hiring/status";
import { StatusTag } from "../../components/hiring/StatusTag";
import { AppHeader } from "../../components/ui/AppHeader";
import { Button, ButtonLink } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { EmptyState, LoadError, LoadingArea, Notice, Skeleton } from "../../components/ui/Feedback";
import { SelectField, TextAreaField, TextField } from "../../components/ui/Field";
import { SearchBar } from "../../components/ui/SearchBar";
import { Switch } from "../../components/ui/Switch";
import kavin from "../../assets/people/kavin.jpg";
import tharushi from "../../assets/people/tharushi.jpg";

const colours = [
  ["Coral", "bg-coral", "The accent: the one thing to act on"],
  ["Deep", "bg-deep", "Headers and dark panels"],
  ["Teal", "bg-teal", "Selected things and finished steps"],
  ["Mist", "bg-mist", "Quiet panels"],
  ["Ink", "bg-ink", "Text"],
  ["Soft ink", "bg-ink-soft", "Supporting text"],
  ["Line", "bg-line", "Lines between rows"],
  ["Problem", "bg-problem", "Errors and deleting only"],
] as const;

const longName = "Wickramasinghe Arachchilage Don Chandrasekara Bandaranayake-Gunawardena";

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line px-gutter py-14 desk:py-20">
      <h2 className="mb-8 text-page">{title}</h2>
      {children}
    </section>
  );
}

/** Every shared part on one page, for checking by eye. Only exists while developing. */
export function DesignPage() {
  const [query, setQuery] = useState("");
  const [remote, setRemote] = useState(true);
  const [local, setLocal] = useState(false);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ApplicationStatus>("interview");

  return (
    <>
      <AppHeader
        label="Recruiter"
        items={[
          { label: "Shared parts", to: "/design" },
          { label: "Post a job", to: "/design/post-a-job" },
          { label: "Find candidates", to: "/design/find-candidates" },
          { label: "Messages", to: "/design/messages" },
        ]}
      />
      <main>
        <div className="px-gutter py-14 desk:py-20">
          <h1 className="text-section">Shared parts</h1>
          <p className="mt-5 max-w-[60ch] text-lead">
            Everything the HireEase screens are built from. The people and jobs here are made-up
            sample data.
          </p>
        </div>

        <Part title="Colours">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-7 desk:grid-cols-4">
            {colours.map(([name, swatch, use]) => (
              <li key={name}>
                <div className={`h-20 rounded-control ${swatch}`} />
                <p className="mt-2.5 font-semibold">{name}</p>
                <p className="text-small text-ink-soft">{use}</p>
              </li>
            ))}
          </ul>
        </Part>

        <Part title="Text sizes">
          <div className="grid gap-6">
            <p className="text-display">One platform.</p>
            <p className="text-section">One platform. Both sides see why.</p>
            <p className="text-page">Find candidates</p>
            <p className="text-heading">React developer</p>
            <p className="text-lead">Both people see the same gap, so nobody has to guess.</p>
            <p>Lives in Dehiwala, next to Colombo. Open to remote work.</p>
            <p className="text-small text-ink-soft">Work history: 2021 to now</p>
          </div>
        </Part>

        <Part title="Grid">
          <div className="grid-12 gap-y-column text-small font-semibold">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="grid h-24 place-items-center rounded-control bg-mist max-desk:nth-[n+5]:hidden"
              >
                {i + 1}
              </div>
            ))}
          </div>
        </Part>

        <Part title="Buttons">
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setOpen(true)}>Message Kavin</Button>
            <Button look="outline">Shortlist</Button>
            <Button look="quiet">Withdraw</Button>
            <Button look="danger">Delete job</Button>
            <Button busyLabel="Saving…">Save</Button>
            <Button disabled>Post job</Button>
            <ButtonLink look="outline" to="/">
              Go to the home page
            </ButtonLink>
          </div>
          <div className="on-dark mt-4 flex flex-wrap gap-3 rounded-panel bg-deep p-6 text-white">
            <Button>Find people</Button>
            <Button look="outline">See how it works</Button>
          </div>
        </Part>

        <Part title="Search bar">
          <div className="max-w-3xl">
            <SearchBar
              label="Describe the person you need"
              placeholder="Type who you need"
              buttonLabel="Find people"
              onSearch={setQuery}
            />
            <p className="mt-3 min-h-6" role="status">
              {query && `You searched for “${query}”.`}
            </p>
          </div>
        </Part>

        <Part title="Form fields">
          <form
            noValidate
            onSubmit={(event) => event.preventDefault()}
            className="grid max-w-4xl items-start gap-x-6 gap-y-7 desk:grid-cols-2"
          >
            <TextField label="Job title" required autoComplete="off" />
            <TextField
              label="Email"
              type="email"
              required
              autoComplete="email"
              defaultValue="kavin.example"
              error="Add the part after the name, such as @example.com."
            />
            <SelectField label="City" required defaultValue="Colombo">
              <option>Colombo</option>
              <option>Galle</option>
              <option>Kandy</option>
            </SelectField>
            <TextField
              label="Monthly salary"
              hint="In LKR, before tax."
              inputMode="numeric"
              autoComplete="off"
            />
            <div className="desk:col-span-2">
              <TextAreaField label="About the job" required />
            </div>
          </form>
          <div className="mt-6 flex flex-wrap gap-x-10">
            <Switch label="Remote is fine" checked={remote} onChange={setRemote} />
            <Switch label="Lives in Colombo" checked={local} onChange={setLocal} />
          </div>
        </Part>

        <Part title="People">
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 wide:grid-cols-4">
            <li>
              <PersonCard
                name="Tharushi Fernando"
                role="Frontend developer"
                city="Colombo"
                photo={tharushi}
                met={4}
                asked={4}
                reason="Nothing is missing."
                actions={
                  <>
                    <Button>Message</Button>
                    <Button look="outline">Shortlist</Button>
                  </>
                }
              />
            </li>
            <li>
              <PersonCard
                name="Kavin Selvarajah"
                role="Full-stack developer"
                city="Dehiwala"
                photo={kavin}
                met={3}
                asked={4}
                reason="Gap: Dehiwala, next to Colombo."
                actions={
                  <>
                    <Button>Message</Button>
                    <Button look="outline">Shortlist</Button>
                  </>
                }
              />
            </li>
            <li>
              <PersonCard
                name={longName}
                role="Senior full-stack developer and technical team lead"
                city="Sri Jayawardenepura Kotte"
                met={3}
                asked={4}
                reason="Long name, no photo."
                actions={
                  <>
                    <Button>Message</Button>
                    <Button look="outline">Shortlist</Button>
                  </>
                }
              />
            </li>
            <li>
              <PersonCard
                name="Imran"
                role="Web developer"
                photo="/no-such-photo.jpg"
                met={0}
                asked={4}
                reason="One name, no city, broken photo."
              />
            </li>
          </ul>
        </Part>

        <Part title="Jobs">
          <ul className="grid gap-4 desk:grid-cols-3">
            <li>
              <JobCard
                best
                to="/design"
                title="React developer"
                company="Travel booking team"
                city="Colombo"
                met={3}
                asked={3}
                reason="Uses React. Asks for 3 years. Remote possible."
              />
            </li>
            <li>
              <JobCard
                to="/design"
                title="Vue developer"
                company="Clinic software team"
                city="Kandy"
                met={2}
                asked={3}
                reason="Gap: needs Vue."
              />
            </li>
            <li>
              <JobCard
                to="/design"
                title="Senior platform and infrastructure reliability engineer, contract"
                company="Logistics team"
                met={1}
                asked={3}
                reason="Long title, no city."
              />
            </li>
          </ul>
        </Part>

        <Part title="Why it matches">
          <div className="max-w-3xl">
            <MatchTable
              caption="How Kavin compares with the React developer job"
              askedBy="They ask"
              heldBy="You have"
              rows={[
                { asked: "React", has: "React, 3 years", met: true },
                { asked: "3 years’ experience", has: "5 years in total", met: true },
                { asked: "Based in Colombo", has: "Dehiwala, next to Colombo", met: false },
                { asked: "Remote possible", has: "Open to remote", met: true },
              ]}
            />
          </div>
        </Part>

        <Part title="Where an application stands">
          <div className="grid max-w-3xl gap-8">
            <SelectField
              label="Show status"
              required
              value={status}
              onChange={(event) => setStatus(applicationStatusSchema.parse(event.target.value))}
            >
              {applicationStatusSchema.options.map((option) => (
                <option key={option} value={option}>
                  {statusLabels[option]}
                </option>
              ))}
            </SelectField>
            <StageTracker status={status} />
            <div className="flex flex-wrap gap-2.5">
              {applicationStatusSchema.options.map((option) => (
                <StatusTag key={option} status={option} />
              ))}
            </div>
          </div>
        </Part>

        <Part title="Messages to the user">
          <div className="grid max-w-3xl gap-3">
            <Notice tone="done">Your profile is saved.</Notice>
            <Notice tone="problem">
              Your message was not sent. Check your connection and try again.
            </Notice>
          </div>
        </Part>

        <Part title="Empty, failed and loading">
          <div className="grid gap-x-10 gap-y-6 desk:grid-cols-3">
            <EmptyState title="No applications yet" action={<Button>Find jobs</Button>}>
              When you apply for a job, you can follow it here.
            </EmptyState>
            <LoadError title="Jobs did not load" onRetry={() => undefined}>
              The server may be waking up, which can take about a minute.
            </LoadError>
            <LoadingArea label="Loading people">
              <div className="py-12">
                <Skeleton className="aspect-[3/2] w-full" />
                <Skeleton className="mt-4 h-6 w-2/3" />
                <Skeleton className="mt-3 h-5 w-1/2" />
              </div>
            </LoadingArea>
          </div>
        </Part>
      </main>

      <Dialog open={open} title="Message Kavin" onClose={() => setOpen(false)}>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <TextAreaField
            label="Your message"
            required
            defaultValue="Hi Kavin, your React work fits. Could you come to our Colombo office twice a week?"
          />
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="submit">Send message</Button>
            <Button look="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
