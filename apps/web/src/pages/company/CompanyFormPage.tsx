import { companySchema, type Company } from "@hireease/shared";
import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { FilePick } from "../../components/ui/FilePick";
import { Logo } from "../../components/hiring/Logo";
import { Part } from "../../components/page/Part";
import { Button, ButtonLink } from "../../components/ui/Button";
import { TextAreaField, TextField } from "../../components/ui/Field";
import { SaveBar } from "../../components/ui/SaveBar";
import { fieldErrors, focusFirstError, type FieldErrors } from "../../lib/useSubmit";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { useUnsavedWarning } from "../../lib/useUnsavedWarning";
import { CompanyOpening } from "./CompanyOpening";

type CompanyFormPageProps = {
  /** The company as last saved, or null for a recruiter who has not added one. */
  company: (Company & { id: string }) | null;
  logo: string | null;
  actions: {
    save: (company: Company) => Promise<void>;
    uploadLogo: (file: File) => Promise<void>;
    removeLogo: () => Promise<void>;
  };
};

const toDraft = (company: Company | null): Company => ({
  name: company?.name ?? "",
  website: company?.website ?? "",
  description: company?.description ?? "",
});

export function CompanyFormPage({ company, logo, actions }: CompanyFormPageProps) {
  const sibling = useSiblingPath();
  const [draft, setDraft] = useState(() => toDraft(company));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);
  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(company));
  useUnsavedWarning(changed);

  function change(part: Partial<Company>) {
    setDraft((current) => ({ ...current, ...part }));
    setResult(null);
    const fixed = Object.fromEntries(Object.keys(part).map((field) => [field, undefined]));
    setErrors((current) => ({ ...current, ...fixed }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const parsed = companySchema.safeParse(draft);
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
      <CompanyOpening
        company={draft}
        logo={logo}
        heading={company ? "Your company" : "Add your company"}
      >
        <p className="mt-3">
          {company
            ? "This is what candidates see. It changes while you type."
            : "Candidates see this beside your jobs, so add it before you post one."}
        </p>
        {company && (
          <ButtonLink look="outline" to={sibling(`companies/${company.id}`)} className="mt-6">
            See the public page
          </ButtonLink>
        )}
      </CompanyOpening>

      <div className="px-gutter pt-6 pb-16">
        <Part title="About the company">
          <form
            id="company"
            noValidate
            onSubmit={(event) => void save(event)}
            className="grid gap-5"
          >
            <TextField
              label="Company name"
              autoComplete="organization"
              required
              value={draft.name}
              error={errors.name}
              onChange={(event) => change({ name: event.target.value })}
            />
            <TextField
              label="Website"
              placeholder="Such as example.com"
              inputMode="url"
              autoComplete="url"
              value={draft.website}
              error={errors.website}
              onChange={(event) => change({ website: event.target.value })}
            />
            <TextAreaField
              label="What you do"
              hint="What you make, who it is for, and how many of you there are."
              rows={7}
              value={draft.description}
              error={errors.description}
              onChange={(event) => change({ description: event.target.value })}
            />
            {!company && (
              <div>
                <Button type="submit" busyLabel={saving && "Saving…"}>
                  Add company
                </Button>
                {result === "failed" && (
                  <p role="alert" className="mt-3 font-semibold text-problem">
                    Not saved. Check your connection and try again.
                  </p>
                )}
              </div>
            )}
          </form>
        </Part>

        {company && (
          <Part title="Logo">
            <FilePick
              what="logo"
              current={logo && <Logo name={draft.name} src={logo} className="mb-3 size-32" />}
              hint="Optional. A JPG or PNG up to 2 MB. A square one works best."
              types={["image/jpeg", "image/png"]}
              wrongType="Choose a JPG or PNG picture."
              maxMb={2}
              onUpload={actions.uploadLogo}
              onRemove={actions.removeLogo}
            />
          </Part>
        )}
      </div>

      {company && (
        <SaveBar
          form="company"
          label="Save company"
          changed={changed}
          saving={saving}
          result={result}
          saved="Saved. Candidates see the new version."
          onUndo={() => {
            setDraft(toDraft(company));
            setErrors({});
            setResult(null);
          }}
        />
      )}
    </main>
  );
}
