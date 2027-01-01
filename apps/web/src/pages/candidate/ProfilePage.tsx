import {
  candidateProfileSchema,
  missingToBeFound,
  yearsWorked,
  type CandidateProfile,
  type Visibility,
} from "@hireease/shared";
import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Portrait } from "../../components/hiring/Portrait";
import { SkillsEditor } from "../../components/hiring/SkillsEditor";
import { HeroLoading, HeroPhoto, HeroTitle, PageHero } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { ChoiceGroup } from "../../components/ui/ChoiceGroup";
import { LoadingArea, Notice, Skeleton } from "../../components/ui/Feedback";
import { TextField } from "../../components/ui/Field";
import { FilePick } from "../../components/ui/FilePick";
import { SaveBar } from "../../components/ui/SaveBar";
import { Switch } from "../../components/ui/Switch";
import { formatList } from "../../lib/format";
import { fieldErrors, focusFirstError, type FieldErrors } from "../../lib/useSubmit";
import { useUnsavedWarning } from "../../lib/useUnsavedWarning";
import { HistoryEditor, type HistoryWords } from "./HistoryEditor";

export type ProfileActions = {
  save: (profile: CandidateProfile) => Promise<void>;
  setVisibility: (visibility: Visibility) => Promise<void>;
  uploadPhoto: (file: File) => Promise<void>;
  removePhoto: () => Promise<void>;
  uploadCv: (file: File) => Promise<void>;
  removeCv: () => Promise<void>;
};

type ProfilePageProps = {
  /** The profile as last saved. */
  profile: CandidateProfile;
  visibility: Visibility;
  photo: string | null;
  cv: { name: string } | null;
  actions: ProfileActions;
};

const jobWords: HistoryWords = {
  one: "job",
  title: "Job title",
  place: "Company",
  ongoing: "I still work here",
  details: "What you did",
  empty: "No jobs yet. Internships and freelance work count too.",
};

const courseWords: HistoryWords = {
  one: "course",
  title: "Course or degree",
  place: "School or university",
  ongoing: "I am still studying",
  details: "Anything to add",
  empty: "No courses yet.",
};

export function ProfilePage({ profile, visibility, photo, cv, actions }: ProfilePageProps) {
  const [draft, setDraft] = useState(profile);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);
  const changed = JSON.stringify(draft) !== JSON.stringify(profile);

  useUnsavedWarning(changed);

  function change(part: Partial<CandidateProfile>) {
    setDraft((current) => ({ ...current, ...part }));
    setResult(null);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const parsed = candidateProfileSchema.safeParse(draft);
    if (!parsed.success) {
      flushSync(() => setErrors(fieldErrors(parsed.error)));
      return focusFirstError(form);
    }
    setErrors({});
    setSaving(true);
    try {
      await actions.save(parsed.data);
      setDraft(parsed.data);
      setResult("saved");
    } catch {
      setResult("failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <LiveProfile profile={draft} visibility={visibility} photo={photo} />
      <div className="px-gutter pt-6 pb-16">
        <Part title="Who can find you">
          <VisibilityChoice
            profile={profile}
            visibility={visibility}
            onChange={actions.setVisibility}
          />
        </Part>

        <Part title="About you">
          <form id="about" noValidate onSubmit={(event) => void save(event)}>
            <div className="grid items-start gap-5 sm:grid-cols-2">
              <TextField
                label="Full name"
                autoComplete="name"
                required
                value={draft.name}
                error={errors.name}
                onChange={(event) => change({ name: event.target.value })}
              />
              <TextField
                label="What you do"
                placeholder="Such as Full-stack developer"
                autoComplete="organization-title"
                required
                value={draft.title}
                error={errors.title}
                onChange={(event) => change({ title: event.target.value })}
              />
              <TextField
                label="City"
                autoComplete="address-level2"
                required
                value={draft.city}
                error={errors.city}
                onChange={(event) => change({ city: event.target.value })}
              />
              <div className="sm:pt-7.5">
                <Switch
                  label="Open to remote work"
                  checked={draft.remote}
                  onChange={(remote) => change({ remote })}
                />
              </div>
            </div>
          </form>
        </Part>

        <Part title="Photo">
          <FilePick
            what="photo"
            current={
              photo && <Portrait name={draft.name} photo={photo} className="mb-3 max-w-60" />
            }
            hint="Optional. A JPG or PNG up to 2 MB."
            types={["image/jpeg", "image/png"]}
            wrongType="Choose a JPG or PNG picture."
            maxMb={2}
            onUpload={actions.uploadPhoto}
            onRemove={actions.removePhoto}
          />
        </Part>

        <Part title="Skills">
          <SkillsEditor
            skills={draft.skills}
            onChange={(skills) => change({ skills })}
            listLabel="Your skills"
            empty="No skills yet. Recruiters search by these."
          />
        </Part>

        <Part title="Experience">
          <HistoryEditor
            words={jobWords}
            entries={draft.experience}
            onChange={(experience) => change({ experience })}
          />
        </Part>

        <Part title="Education">
          <HistoryEditor
            words={courseWords}
            entries={draft.education}
            onChange={(education) => change({ education })}
          />
        </Part>

        <Part title="CV">
          <FilePick
            what="CV"
            current={cv && <p className="mb-1 font-semibold wrap-anywhere">{cv.name}</p>}
            hint="A PDF up to 5 MB. Only companies you apply to can open it."
            types={["application/pdf"]}
            wrongType="Choose a PDF. You can save a Word file as a PDF first."
            maxMb={5}
            onUpload={actions.uploadCv}
            onRemove={actions.removeCv}
          />
        </Part>
      </div>

      <SaveBar
        form="about"
        label="Save profile"
        changed={changed}
        saving={saving}
        result={result}
        saved="Your profile is saved."
        onUndo={() => {
          setDraft(profile);
          setErrors({});
          setResult(null);
        }}
      />
    </main>
  );
}

function VisibilityChoice(props: {
  profile: CandidateProfile;
  visibility: Visibility;
  onChange: (visibility: Visibility) => Promise<void>;
}) {
  const { profile, visibility, onChange } = props;
  const [pending, setPending] = useState<Visibility | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function choose(next: Visibility) {
    if (pending) return;
    const missing = missingToBeFound(profile);
    if (next === "open" && missing.length > 0) {
      setProblem(`Add ${formatList(missing)} and save, then choose Open to Work.`);
      return;
    }
    setProblem(null);
    setPending(next);
    try {
      await onChange(next);
    } catch {
      setProblem("That was not changed. Check your connection and try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <ChoiceGroup
        legend="Who can see your profile?"
        name="visibility"
        value={pending ?? visibility}
        onChange={(next) => void choose(next)}
        options={[
          { value: "private", label: "Private", hint: "Only companies you apply to." },
          { value: "open", label: "Open to Work", hint: "Every recruiter, when they search." },
        ]}
      />
      <p role="status" className="sr-only">
        {pending && "Changing who can see your profile"}
      </p>
      {problem && (
        <div className="mt-3">
          <Notice tone="problem">{problem}</Notice>
        </div>
      )}
    </div>
  );
}

/** The profile as a recruiter meets it, changing while it is typed. */
function LiveProfile(props: {
  profile: CandidateProfile;
  visibility: Visibility;
  photo: string | null;
}) {
  const { profile, visibility, photo } = props;
  const years = yearsWorked(profile.experience, new Date().getFullYear());
  const name = profile.name.trim() || "Your name";
  const facts = [
    profile.city.trim(),
    profile.remote && "open to remote work",
    years > 0 && `${years} ${years === 1 ? "year" : "years"} of experience`,
  ].filter(Boolean);
  return (
    <PageHero>
      <h1 className="text-heading">Your profile</h1>
      <HeroTitle
        as="p"
        lines={name.split(/\s+/)}
        // A steady height, so the form stays still while the name changes size.
        className="mt-[clamp(1rem,2vw,2rem)] grid min-h-[5.5rem] content-end wrap-anywhere desk:block desk:min-h-[24svh]"
      />
      <div className="grid-12 mt-6 items-end gap-y-8 desk:mt-9">
        <div className="col-span-full min-w-0 desk:col-span-7">
          <p className="text-page wrap-anywhere">{profile.title.trim() || "What you do"}</p>
          {facts.length > 0 && (
            <p className="mt-3 text-lead first-letter:uppercase">{facts.join(", ")}</p>
          )}
          {profile.skills.length > 0 && (
            <ul aria-label="Skills recruiters see" className="mt-5 flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li
                  key={skill}
                  className="rise-quick max-w-full rounded-control bg-teal px-3 py-1.5 font-semibold wrap-anywhere"
                >
                  {skill}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6">
            {visibility === "open"
              ? "This is how recruiters see you when they search."
              : "This is how recruiters would see you. You are hidden from search while you are private."}
          </p>
        </div>
        <HeroPhoto
          name={name}
          src={photo}
          className="hero-drift col-span-full aspect-[4/3] object-[50%_18%] desk:col-span-4 desk:col-start-9 desk:aspect-auto desk:h-[clamp(15rem,46svh,32rem)]"
        />
      </div>
    </PageHero>
  );
}

export function ProfileLoading() {
  return (
    <main>
      <HeroLoading title="Your profile" />
      <LoadingArea label="Loading your profile">
        <div className="grid gap-5 px-gutter py-12 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
