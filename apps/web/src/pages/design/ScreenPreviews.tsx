import type { CandidateProfile, Visibility } from "@hireease/shared";
import { useEffect, useState, type ReactNode } from "react";
import { Route, Routes, useLocation, useNavigate, useSearchParams } from "react-router";
import kavin from "../../assets/people/kavin.jpg";
import { setMotion, type Motion } from "../../components/motion/motion";
import { AppHeader } from "../../components/ui/AppHeader";
import { Notice } from "../../components/ui/Feedback";
import { ApiRequestError } from "../../lib/api";
import { SignInPage } from "../auth/SignInPage";
import { SignUpPage } from "../auth/SignUpPage";
import { CandidateDashboard, CandidateDashboardLoading } from "../candidate/CandidateDashboard";
import { ProfileLoading, ProfilePage } from "../candidate/ProfilePage";
import { LandingPage } from "../landing/LandingPage";
import { NotFoundPage } from "../NotFoundPage";
import { DesignPage } from "./DesignPage";
import { CompanyFormPreview, CompanyPreview, JobPreview, OfferPreview } from "./DetailPreviews";
import { FindJobsPreview, FindPeoplePreview, MessagesPreview } from "./SearchPreviews";
import { DidNotLoad, offline, pretend } from "./pretend";
import {
  ApplicantsPreview,
  EditJobPreview,
  NewJobPreview,
  RecruiterDashboardPreview,
} from "./RecruiterPreviews";
import {
  applications,
  fullProfile,
  longApplications,
  longProfile,
  newProfile,
  suggestions,
} from "./samples";

/** Screens and the situations each can be shown in. The first situation is the usual one. */
const screens = [
  { path: "landing", label: "Landing page", shows: ["usual"] },
  {
    path: "sign-in",
    label: "Sign in",
    shows: ["works", "wrong password", "no connection", "slow"],
  },
  { path: "sign-up", label: "Sign up", shows: ["works", "email taken", "no connection"] },
  {
    path: "applications",
    label: "Candidate dashboard",
    shows: ["usual", "new account", "long names", "loading", "did not load", "withdraw fails"],
  },
  {
    path: "profile",
    label: "Profile",
    shows: ["usual", "new account", "long names", "loading", "did not load", "save fails"],
  },
  {
    path: "hiring",
    label: "Recruiter dashboard",
    shows: ["usual", "nobody waiting", "new account", "long names", "loading", "did not load"],
  },
  { path: "jobs/new", label: "Post a job", shows: ["usual", "save fails"] },
  {
    path: "jobs/r1/edit",
    label: "Edit a job",
    shows: ["usual", "long names", "loading", "did not load", "save fails"],
  },
  {
    path: "jobs/r1/applicants",
    label: "Applicants",
    shows: ["usual", "nobody yet", "long names", "loading", "did not load", "change fails"],
  },
  {
    path: "find-people",
    label: "Find people",
    shows: ["usual", "AI is away", "no open jobs", "long names", "search fails", "message fails"],
  },
  {
    path: "jobs",
    label: "Find jobs",
    shows: ["usual", "AI is away", "empty profile", "long names", "search fails", "apply fails"],
  },
  {
    path: "jobs/j2",
    label: "Job details",
    shows: [
      "usual",
      "closed",
      "empty profile",
      "long names",
      "loading",
      "did not load",
      "apply fails",
    ],
  },
  {
    path: "offers/a1",
    label: "Offer",
    shows: [
      "usual",
      "accepted",
      "declined",
      "no message",
      "long names",
      "loading",
      "did not load",
      "answer fails",
    ],
  },
  {
    path: "company",
    label: "Company, recruiter",
    shows: ["usual", "new account", "long names", "loading", "did not load", "save fails"],
  },
  {
    path: "companies/travel-booking-team",
    label: "Company, public",
    shows: ["usual", "signed out", "no open jobs", "long names", "loading", "did not load"],
  },
  {
    path: "messages",
    label: "Messages",
    shows: [
      "usual",
      "as recruiter",
      "as candidate",
      "no messages",
      "long names",
      "loading",
      "did not load",
      "sending fails",
    ],
  },
] as const;

// The preview plays its motion even where the computer has animations turned off.
const remembered = (): Motion =>
  sessionStorage.getItem("preview-motion") === "less" ? "less" : "full";
setMotion(remembered());

/** Every screen with sample data. Only exists while developing. */
export function ScreenPreviews() {
  return (
    <Routes>
      <Route index element={<DesignPage />} />
      <Route path="landing" element={<Preview>{() => <LandingPage />}</Preview>} />
      <Route
        path="sign-in"
        element={<Preview>{(show) => <SignInPreview show={show} />}</Preview>}
      />
      <Route
        path="sign-up"
        element={<Preview>{(show) => <SignUpPreview show={show} />}</Preview>}
      />
      <Route
        path="applications"
        element={<Preview side="candidate">{(show) => <DashboardPreview show={show} />}</Preview>}
      />
      <Route
        path="profile"
        element={<Preview side="candidate">{(show) => <ProfilePreview show={show} />}</Preview>}
      />
      <Route
        path="hiring"
        element={
          <Preview side="recruiter">{(show) => <RecruiterDashboardPreview show={show} />}</Preview>
        }
      />
      <Route
        path="jobs/new"
        element={<Preview side="recruiter">{(show) => <NewJobPreview show={show} />}</Preview>}
      />
      <Route
        path="jobs/:id/edit"
        element={<Preview side="recruiter">{(show) => <EditJobPreview show={show} />}</Preview>}
      />
      <Route
        path="jobs/:id/applicants"
        element={<Preview side="recruiter">{(show) => <ApplicantsPreview show={show} />}</Preview>}
      />
      <Route
        path="find-people"
        element={<Preview side="recruiter">{(show) => <FindPeoplePreview show={show} />}</Preview>}
      />
      <Route
        path="jobs"
        element={<Preview side="candidate">{(show) => <FindJobsPreview show={show} />}</Preview>}
      />
      <Route
        path="messages"
        element={
          <Preview side="last">
            {(show, side) => <MessagesPreview show={show} side={side} />}
          </Preview>
        }
      />
      <Route
        path="jobs/:id"
        element={<Preview side="candidate">{(show) => <JobPreview show={show} />}</Preview>}
      />
      <Route
        path="offers/:id"
        element={<Preview side="candidate">{(show) => <OfferPreview show={show} />}</Preview>}
      />
      <Route
        path="company"
        element={<Preview side="recruiter">{(show) => <CompanyFormPreview show={show} />}</Preview>}
      />
      <Route
        path="companies/:id"
        element={<Preview side="last">{(show) => <CompanyPreview show={show} />}</Preview>}
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

type Side = "candidate" | "recruiter";
type PreviewProps = { side?: Side | "last"; children: (show: string, side: Side) => ReactNode };

const menus = {
  candidate: [
    { label: "Applications", to: "/design/applications" },
    { label: "Find jobs", to: "/design/jobs" },
    { label: "Messages", to: "/design/messages" },
    { label: "Profile", to: "/design/profile" },
  ],
  recruiter: [
    { label: "Jobs", to: "/design/hiring" },
    { label: "Find people", to: "/design/find-people" },
    { label: "Messages", to: "/design/messages" },
    { label: "Company", to: "/design/company" },
  ],
};

/** Whose menu a screen that both sides have, such as Messages, should show. */
const sideKey = "preview-side";

function Preview({ side, children }: PreviewProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const [motion, chooseMotion] = useState(remembered);
  const [grid, setGrid] = useState(false);
  const screen = screens.find((item) => pathname === `/design/${item.path}`);
  const show = params.get("show") ?? screen?.shows[0] ?? "";
  const last = sessionStorage.getItem(sideKey) === "recruiter" ? "recruiter" : "candidate";
  const asked =
    show === "as recruiter" ? "recruiter" : show === "as candidate" ? "candidate" : last;
  const menu = side === "last" ? asked : side;
  useEffect(() => {
    if (menu) sessionStorage.setItem(sideKey, menu);
  }, [menu]);
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line bg-mist px-gutter py-1.5 text-small">
        <p className="mr-auto font-semibold">Example. The people and jobs are made up.</p>
        <label className="flex items-center gap-2">
          Screen
          <select
            value={screen?.path ?? ""}
            onChange={(event) => void navigate(`/design/${event.target.value}`)}
            className="min-h-11 rounded-control border-[1.5px] border-ink-soft bg-white px-2"
          >
            {!screen && <option value="">Another one</option>}
            {screens.map((item) => (
              <option key={item.path} value={item.path}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        {screen && (
          <label className="flex items-center gap-2">
            Show
            <select
              value={show}
              onChange={(event) => setParams({ show: event.target.value })}
              className="min-h-11 rounded-control border-[1.5px] border-ink-soft bg-white px-2"
            >
              {screen.shows.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
        )}
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={motion === "full"}
            onChange={(event) => {
              const next = event.target.checked ? "full" : "less";
              sessionStorage.setItem("preview-motion", next);
              setMotion(next);
              chooseMotion(next);
            }}
            className="size-5"
          />
          Motion
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={grid}
            onChange={(event) => setGrid(event.target.checked)}
            className="size-5"
          />
          Grid
        </label>
      </div>
      {grid && (
        <div
          aria-hidden="true"
          className="grid-12 pointer-events-none fixed inset-0 z-50 px-gutter"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="h-dvh bg-coral/25 max-desk:nth-[n+5]:hidden" />
          ))}
        </div>
      )}
      {menu && (
        <AppHeader
          label={menu === "recruiter" ? "Recruiter" : "Candidate"}
          items={menus[menu]}
          onSignOut={() => undefined}
        />
      )}
      <div key={`${pathname} ${show} ${motion}`} className="desk:[--view:calc(100svh-3.55rem)]">
        {children(show, menu ?? "candidate")}
      </div>
    </>
  );
}

function Done({ children }: { children: ReactNode }) {
  return (
    <div className="px-gutter py-10">
      <Notice tone="done">{children}</Notice>
    </div>
  );
}

function SignInPreview({ show }: { show: string }) {
  const [done, setDone] = useState(false);
  if (done) return <Done>Signed in. The dashboard opens here.</Done>;
  return (
    <SignInPage
      onSignIn={async () => {
        await pretend(show, {
          "wrong password": () => new ApiRequestError(401, "Wrong password"),
          "no connection": offline,
        });
        setDone(true);
      }}
      onDemo={async () => {
        await pretend(show, { "no connection": offline });
        setDone(true);
      }}
    />
  );
}

function SignUpPreview({ show }: { show: string }) {
  const [done, setDone] = useState(false);
  if (done) return <Done>Account created. The profile or company page opens here.</Done>;
  return (
    <SignUpPage
      onSignUp={async () => {
        await pretend(show, {
          "email taken": () => new ApiRequestError(409, "Email in use"),
          "no connection": offline,
        });
        setDone(true);
      }}
    />
  );
}

function DashboardPreview({ show }: { show: string }) {
  const [list, setList] = useState(
    show === "new account" ? [] : show === "long names" ? longApplications : applications,
  );
  if (show === "loading") return <CandidateDashboardLoading />;
  if (show === "did not load") return <DidNotLoad title="Your applications did not load" />;
  const isNew = show === "new account";
  return (
    <CandidateDashboard
      applications={list}
      suggestions={isNew ? [] : suggestions}
      visibility={isNew ? "private" : "open"}
      profileNeeds={isNew ? ["what you do", "your city", "at least one skill"] : ["a CV"]}
      onWithdraw={async (id) => {
        await pretend(show, { "withdraw fails": offline });
        setList((current) =>
          current.map((item) =>
            item.id === id ? { ...item, status: "withdrawn", changedOn: "2026-12-29" } : item,
          ),
        );
      }}
    />
  );
}

function ProfilePreview({ show }: { show: string }) {
  const start =
    show === "new account" ? newProfile : show === "long names" ? longProfile : fullProfile;
  const [profile, setProfile] = useState<CandidateProfile>(start);
  const [visibility, setVisibility] = useState<Visibility>(
    show === "new account" ? "private" : "open",
  );
  const [photo, setPhoto] = useState<string | null>(show === "usual" ? kavin : null);
  const [cv, setCv] = useState<{ name: string } | null>(null);
  if (show === "loading") return <ProfileLoading />;
  if (show === "did not load") return <DidNotLoad title="Your profile did not load" />;
  const send = () => pretend(show, { "save fails": offline });
  return (
    <ProfilePage
      profile={profile}
      visibility={visibility}
      photo={photo}
      cv={cv}
      actions={{
        save: (next) => send().then(() => setProfile(next)),
        setVisibility: (next) => send().then(() => setVisibility(next)),
        uploadPhoto: (file) => send().then(() => setPhoto(URL.createObjectURL(file))),
        removePhoto: () => send().then(() => setPhoto(null)),
        uploadCv: (file) => send().then(() => setCv({ name: file.name })),
        removeCv: () => send().then(() => setCv(null)),
      }}
    />
  );
}
