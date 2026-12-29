# HireEase

A hiring platform where candidates find and apply for jobs, and recruiters find people by describing who they need in plain English.

> **Status:** in development. The project setup is done, and the screen designs come next. Nothing below marked "planned" works yet.

## What it will do

| For candidates                                          | For recruiters                                                  | Status                  |
| ------------------------------------------------------- | --------------------------------------------------------------- | ----------------------- |
| Sign up, build a profile, control who sees it           | Sign up, create a company page                                  | Planned (Phase 2 and 3) |
| Search jobs, apply in one click, track each application | Post jobs, review applicants, update their status               | Planned (Phase 3)       |
| Search jobs in plain English                            | Search candidates in plain English, with reasons for each match | Planned (Phase 4)       |
| Chat live and answer offers                             | Chat live and send offers                                       | Planned (Phase 5)       |

The full plan, data model and API list are in [docs/PLAN.md](docs/PLAN.md).

## How it is built

TypeScript, React and Vite for the web app. Node.js and Express 5 for the API. MongoDB Atlas, Socket.IO and Gemini are added in later phases.

```
apps/web          React web app
apps/api          Express API
packages/shared   Rules and data shapes used by both
```

Rules live in `packages/shared` so both sides always agree. For example, [`canChangeStatus`](packages/shared/src/applicationStatus.ts) decides who may move an application and where to.

## Run it on your computer

You need [Node.js 24](https://nodejs.org) or newer.

```
git clone https://github.com/Deezer056/hireease-app.git
cd hireease-app
npm install
npm run dev
```

Open http://localhost:5173. The page should say "The API is connected."

The API runs with safe defaults. To change a setting, copy `apps/api/.env.example` to `apps/api/.env`.

## Commands

| Command          | What it does                                                            |
| ---------------- | ----------------------------------------------------------------------- |
| `npm run dev`    | Starts the web app and the API                                          |
| `npm test`       | Runs all tests                                                          |
| `npm run check`  | Runs everything GitHub checks: formatting, lint, types, tests and build |
| `npm run format` | Fixes formatting                                                        |

## Background

HireEase began in August 2025 as a STEM Link group project by a team of five. The team wrote the original requirements and early prototypes. This repository is a solo rebuild with new code, based on those requirements.
