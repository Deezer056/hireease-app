# HireEase plan

Version 1 covers the full path from sign-up to job offer, for candidates and recruiters.

## Scope

| Area          | Version 1                                                  | Later                                               |
| ------------- | ---------------------------------------------------------- | --------------------------------------------------- |
| Accounts      | Sign up, sign in, sign out, two roles, demo logins         | Google sign-in, password reset by email             |
| Candidate     | Profile, CV upload, Open to Work or Private                | Profile views                                       |
| Company       | Company profile with a public page                         | Several recruiters per company, following companies |
| Jobs          | Draft, publish, edit, close, search and filter             | Job analytics                                       |
| Applications  | One-click apply, status tracking, applicant list           | Interview scheduling                                |
| AI search     | Plain-English search for candidates and jobs, with reasons | Automatic CV reading                                |
| Communication | Live messages, notifications, offers                       | Voice and video calls                               |
| Screening     | None                                                       | Exams                                               |

## Application statuses

Applied → Under review → Interview → Offer → Hired

- A recruiter moves an application one step at a time, or rejects it.
- A candidate can withdraw at any step before Hired.
- Only the candidate can accept an offer, which marks the application as Hired.

## Architecture

```mermaid
flowchart TD
  B[Browser] -->|pages, API calls| W[React app on Vercel]
  B -->|live messages| A[Express API on Render]
  W -->|/api| A
  A --> D[(MongoDB Atlas: records, CV files, vector search)]
  A --> G[Gemini API: understands search text]
```

The browser never talks to the database or the AI directly, so every permission check happens in the API.

## Data model

| Collection        | Holds                                                              | Key rule                                          |
| ----------------- | ------------------------------------------------------------------ | ------------------------------------------------- |
| users             | Email, password hash, role                                         | Email is unique, and the hash is never returned   |
| refreshTokens     | Hashed login sessions                                              | Expire automatically and are replaced on each use |
| candidateProfiles | Name, location, skills, experience, education, CV link, visibility | One per user, Private by default                  |
| companies         | Name, logo, description, website, owner                            | One per recruiter in version 1                    |
| jobs              | Title, details, skills, salary, location, status                   | Only the owning company can edit                  |
| applications      | Job, candidate, profile copy, status, status history               | One per candidate per job                         |
| offers            | Application, terms, status                                         | Only the receiving candidate can answer           |
| conversations     | The two participants, related job                                  | One per pair per job                              |
| messages          | Conversation, sender, text, read time                              | Only participants can read                        |
| notifications     | User, type, link, read time                                        | Only the owner can read                           |

Date of birth is not collected, because hiring does not need it.

**Who can see a candidate:** the candidate, any recruiter while the profile is Open to Work, and a recruiter whose job they applied to. That last group sees the copy sent with the application.

## API

Every path starts with `/api`.

| Area              | Endpoints                                                                                                         | Phase |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | ----- |
| Health            | `GET /health`                                                                                                     | 0     |
| Login             | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`; `GET /users/me`                            | 2     |
| Candidate profile | `GET` and `PUT /candidate-profile/me`; `PATCH /candidate-profile/visibility`; `GET /candidates/:id`               | 2     |
| CV                | `POST`, `GET` and `DELETE /candidate-profile/me/cv`; `GET /applications/:id/cv`                                   | 3     |
| Company           | `POST /companies`; `PUT /companies/me`; `GET /companies/:id`                                                      | 3     |
| Jobs              | `POST` and `GET /job-posts`; `GET`, `PUT` and `DELETE /job-posts/:id`                                             | 3     |
| Applications      | `POST /applications`; `GET /applications/me`; `GET /job-posts/:id/applications`; `PATCH /applications/:id/status` | 3     |
| AI search         | `POST /search/candidates`; `POST /search/jobs`                                                                    | 4     |
| Messages          | `POST` and `GET /conversations`; `GET` and `POST /conversations/:id/messages`                                     | 5     |
| Offers            | `POST /offers`; `GET /offers/me`; `PATCH /offers/:id/status`                                                      | 5     |
| Notifications     | `GET /notifications`; `PATCH /notifications/:id/read`                                                             | 5     |

## How AI search will work

1. Gemini pulls filters out of the sentence, such as skills, location and years of experience.
2. The API checks those filters against a fixed schema before using them.
3. Atlas finds records with a similar meaning, limited to those the user may see.
4. The API scores the results and lists matching skills and gaps.

If the AI is unavailable, search falls back to keywords and filters.

## Phases

| Phase            | Builds                                                              | Done when                                                                    |
| ---------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 0. Set up        | Repo, web app, API, shared package, automatic checks                | Both apps start locally and the checks pass on GitHub                        |
| 1. Redesign      | Design system and 10 screens                                        | Both journeys can be clicked through on phone and desktop                    |
| 2. Accounts      | Database, login, profiles, permissions, first deployment            | Tests prove a private profile stays private                                  |
| 3. Core hiring   | Companies, jobs, CV upload, applications, dashboards                | A candidate applies and sees the recruiter's status change                   |
| 4. AI search     | Plain-English search with reasons                                   | 25 of 30 test searches show a correct result in the top five                 |
| 5. Communication | Messages, notifications, offers                                     | Two browsers chat live, and an accepted offer marks the application as Hired |
| 6. Launch        | Demo logins, accessibility, security and privacy checks, case study | A newcomer completes both journeys without help                              |

Phases 0 and 1 are done.

## Working routine

One task per branch, API and tests before the screen, then a pull request with passing checks.
