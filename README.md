# ✈️ WingLabs AI — Web

**An AI-powered learning platform that teaches by doing, not just by reading.**
WingLabs AI is a Learning Management System (LMS) with courses, quizzes and certificates, plus a set of AI learning modes and game-style challenges that make students think, explain and solve problems.

This repository is the **React web app**. It talks to the **FastAPI backend** (`/api/v1`) and shares its look and feel with the **Flutter mobile app**.

> Built for the hackathon by Team WingLabs.

---

## Table of Contents

1. [The Problem](#the-problem)
2. [Our Solution](#our-solution)
3. [Key Features](#key-features)
4. [Tech Stack](#tech-stack)
5. [Architecture](#architecture)
6. [Getting Started](#getting-started)
7. [Configuration](#configuration)
8. [Build and Deploy](#build-and-deploy)
9. [Project Structure](#project-structure)
10. [API Endpoints Used](#api-endpoints-used)
11. [Security and Reliability Notes](#security-and-reliability-notes)
12. [Roadmap](#roadmap)
13. [Team](#team)

---

## The Problem

Most online learning platforms are passive. Students read pages, memorise answers and forget them. There is little practice in explaining ideas, handling real-world cases or applying knowledge under pressure, and almost no personal feedback.

## Our Solution

WingLabs AI turns every course into an active experience. Students learn from lessons, then immediately **talk to an AI tutor, debate it, teach it, solve a time-travel disaster scenario, build a real project, and play a daily puzzle**, all while earning points, streaks, badges and verifiable certificates.

---

## Key Features

### 📚 Core learning
- **Courses and lessons** with enrolment, page-by-page progress tracking and Markdown rendering.
- **Highlight-to-ask AI helper:** select any text in a lesson to get an analogy, an example, or a quick quiz generated from it.
- **Quizzes** with selectable length (3, 5, 10 or 15 questions) and full quiz history.
- **Home dashboard** with progress summary, activity chart, streak and points.

### 🧠 AI Study Lab
Ten AI modes in one place, scoped to the course you pick. Chat modes stream the AI's reply as it is written.

| Mode | What it does |
|---|---|
| **AI Tutor** | Ask anything about the course |
| **Case study** | Work through a real-world case and answer the AI's questions |
| **Debate** | Argue a position while the AI challenges you |
| **Teach back** | Explain a topic in your own words and get feedback |
| **Reverse teacher** | You are the teacher; the AI asks curious questions |
| **Study roadmap** | A step-by-step plan based on the course |
| **My weak spots** | Uses your past quiz mistakes to find what to revise |
| **Notes review** | Paste your notes and get them checked |
| **Flashcards** | Auto-generated cards you can flip |
| **Concept map** | The main ideas and how they branch |

### ⏳ Time Travel Simulation
Travel back to a past aviation accident (for example, 1940 in strong winds). Your mission is to **find what went wrong and prevent it**. "Don't fly that day" is not an accepted answer.

- Scenarios are **topic-based** and stay within the syllabus. They are only revealed when you start.
- Answer by **typing or by voice**; voice is transcribed to text on the backend.
- You get **3 attempts** per scenario, each scored out of 100:
  - **Cause**: 40 points
  - **Solutions**: 40 points
  - **Reasoning**: 20 points
- Full attempt history with score bars.

### 🧩 Daily Puzzle
One key term from the courses every day. Guess the word, and each wrong guess unlocks a more obvious clue. Fewer guesses earn more points. Streaks and stats are tracked.

### 🛠️ Project Lab
Real project briefs per course. Students submit their work and request an **AI review**; submissions and past reviews are kept.

### 🏆 Motivation and recognition
- **Leaderboard:** top learners by points.
- **Streaks, points and badges** (First Steps, Course Finisher, On a Roll, Week Warrior, Rising Star, Scholar).
- **Verified certificates:** finish every page of a course, claim the certificate, download it as a PDF, and let anyone check it on the public `/verify/CODE` page.

### 🌍 Accessibility and account
- **Bilingual AI:** English and **Roman Urdu** toggle for AI responses.
- Email and password sign-up and login, **Google sign-in** (optional), forgot and reset password, and change password in Profile.
- Fully responsive, dark aviation-tech theme that matches the mobile app.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router 6 |
| UI | Custom CSS theme, Lucide icons, `react-markdown` + `remark-gfm` |
| Backend (separate repo) | FastAPI, PostgreSQL, SQLAlchemy and Alembic |
| AI | Google Gemini API (via the backend) |
| Voice | Browser `MediaRecorder` → backend transcription endpoint |
| Auth | JWT bearer token, optional Google Identity Services |
| Mobile (separate repo) | Flutter (`WingLabsAI-Simulation-frontend`) |

---

## Architecture

```
┌────────────────────┐        ┌────────────────────┐        ┌───────────────┐
│  React web app     │        │  FastAPI backend   │        │  Gemini API   │
│  (this repo)       │ ─────► │  /api/v1           │ ─────► │  (AI features)│
├────────────────────┤  REST  ├────────────────────┤        └───────────────┘
│  Flutter mobile    │ ─────► │  PostgreSQL        │
│  app               │        │  (SQLAlchemy)      │
└────────────────────┘        └────────────────────┘
```

Both clients use the **same backend and the same API**, so progress, points and certificates stay in sync between web and mobile.

---

## Getting Started

### Requirements
- **Node.js 18 or newer**
- The **WingLabs backend** running (default `http://localhost:8000`)

### Run locally

```bash
# 1. Install dependencies
npm install

# 2. Create your environment file
cp .env.example .env          # Windows PowerShell: copy .env.example .env

# 3. Start the dev server
npm run dev
```

Open **http://localhost:5173**.

> Use `localhost`, not `127.0.0.1`. The backend only allows the origins listed in its `CORS_ORIGINS`.

### Backend checklist
For everything to work, the backend should have:
- PostgreSQL running with migrations applied
- `GEMINI_API_KEY` set (needed for all AI features)
- `CORS_ORIGINS` including `http://localhost:5173`

Without a Gemini key the AI features show a friendly "AI is busy" message instead of crashing.

---

## Configuration

Settings live in `.env` (never commit this file; it is already in `.gitignore`).

| Variable | Meaning | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL, no trailing slash | `http://localhost:8000/api/v1` |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID. Optional: leave empty to show a "not configured" notice on the Google button | *(empty)* |

In production builds `VITE_API_URL` **must** be set, because there is no localhost fallback.

---

## Build and Deploy

```bash
npm run build      # output in dist/
npm run preview    # test the production build locally
```

1. Set `VITE_API_URL` to your deployed backend before building.
2. Add your site's address to `CORS_ORIGINS` in the **backend** `.env`, for example `CORS_ORIGINS=https://learn.example.com`.
3. The app uses browser routing, so your host must send every unknown path to `index.html`:
   - **Netlify:** add a `_redirects` file containing `/* /index.html 200`
   - **Nginx:** `try_files $uri /index.html;`

---

## Project Structure

```
winglabs-web/
├─ index.html
├─ vite.config.js
├─ .env.example
└─ src/
   ├─ main.jsx            App entry
   ├─ App.jsx             Routes, protected and guest-only guards
   ├─ config.js           Constants, endpoints, limits, languages
   ├─ badges.js           Badge rules and fallbacks
   ├─ hooks.js            useAsync, useDocumentTitle
   ├─ styles.css          Theme (matches the mobile app)
   ├─ api/
   │  ├─ client.js        fetch wrapper: token, errors, 401 handling, streaming
   │  └─ api.js           One function per backend endpoint
   ├─ context/
   │  └─ AuthContext.jsx  Login state
   ├─ components/         Layout, Icon, Markdown, GoogleSignInButton, UI pieces
   └─ pages/              One file per screen
```

**Adding a new backend call:** add a function in `src/api/api.js`, then use it in a page with `useAsync(() => yourCall(), [])`.

---

## API Endpoints Used

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/google`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/change-password` |
| Profile | `GET /profile`, `PATCH /profile` |
| Courses | `GET /courses`, `GET /courses/{slug}`, `GET /courses/pages/{id}`, `POST /courses/{slug}/enroll` |
| Progress | `POST /progress/pages/{id}/read`, `GET /progress/summary`, `/progress/activity`, `/progress/leaderboard` |
| AI helper | `POST /ai/analogy`, `/ai/example`, `/ai/quiz-from-text`, `/ai/ask` |
| AI Study Lab | `POST /ai/lab`, `POST /ai/lab/stream` (streamed, one JSON line per piece) |
| Quiz | `POST /quiz/start`, `POST /quiz/{id}/submit`, `GET /quiz/history` |
| Projects | `GET /projects`, `POST /projects/{id}/submit`, `GET /projects/{id}/submissions`, `POST /projects/submissions/{id}/review` |
| Certificates | `GET /certificates`, `GET /certificates/eligibility/{slug}`, `POST /certificates/{slug}`, `GET /certificates/{code}/pdf`, `GET /certificates/verify/{code}` |
| Daily Puzzle | `GET /puzzle/today`, `POST /puzzle/guess`, `GET /puzzle/stats` |
| Time Travel | `GET /simulation/time-travel/topics`, `POST .../start`, `POST .../transcribe`, `POST .../sessions/{id}/attempts`, `GET .../attempts` |

---

## Security and Reliability Notes

- The login token is stored in `localStorage`. If it expires or is rejected (HTTP 401), the user is logged out automatically.
- The backend rate-limits AI usage (12 AI calls per minute per user). The app shows a friendly message on HTTP 429 or 503.
- Network failures show a clear "cannot reach the server" message instead of a blank screen.
- Secrets stay out of the repo: `.env` is git-ignored, and only `.env.example` is committed.

---

## Roadmap

- Push notifications for streak reminders
- Instructor dashboard for reviewing project submissions
- More Time Travel scenarios across more topics
- More languages for AI responses
- Offline-friendly lessons

---

## Team

| Name | Role |
|---|---|
| *Muhammad Asher Sajid Sheikh* | Team lead, AI features | Unity Simulation |
| Maira Asghar| Backend (FastAPI + PostgreSQL) |
| *Daniyal Akhtar* | Frontend and Mobile app|

---

<p align="center">Made with ☕ for the hackathon · <b>WingLabs AI</b></p>
