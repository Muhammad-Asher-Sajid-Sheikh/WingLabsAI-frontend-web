# ✈️ WingLabs AI

**An AI-powered learning platform that teaches by doing, not just by reading.**

WingLabs AI is a Learning Management System (LMS) built around aviation and engineering. It combines courses, quizzes and certificates with ten AI learning modes, game-style challenges, a Gemini-graded time-travel disaster simulation, and an interactive Unity 3D factory where students build their own aircraft.

One account works everywhere: the **React web app**, the **Flutter mobile app** and the **Unity 3D simulation** all share the same **FastAPI backend**, so logins and scores stay in sync across sites.

> Built for the hackathon by Team WingLabs.

---

## Table of Contents

1. [The Problem](#the-problem)
2. [Our Solution](#our-solution)
3. [Feature Overview](#feature-overview)
4. [Detailed Features](#detailed-features)
5. [Tech Stack](#tech-stack)
6. [Architecture](#architecture)
7. [Getting Started (Web App)](#getting-started-web-app)
8. [Configuration](#configuration)
9. [Build and Deploy](#build-and-deploy)
10. [Project Structure](#project-structure)
11. [API Endpoints Used](#api-endpoints-used)
12. [Security and Reliability Notes](#security-and-reliability-notes)
13. [Roadmap](#roadmap)
14. [Team](#team)

---

## The Problem

Most online learning platforms are passive. Students read pages, memorise answers and forget them. There is little practice in explaining ideas, handling real-world cases or applying knowledge under pressure, and almost no personal feedback. Technical subjects such as flight and aircraft engineering are even harder to learn from text alone, because students never get to build or test anything.

## Our Solution

WingLabs AI turns every course into an active experience. Students learn from lessons, then immediately **talk to an AI tutor, debate it, teach it, solve a time-travel disaster scenario, play a daily puzzle, and build an aircraft in a 3D factory**, all while earning points, streaks, trophies and verifiable certificates.

---

## Feature Overview

| # | Feature | Where |
|---|---|---|
| 1 | AI Personal Tutor | Web, Mobile |
| 2 | Learning Path Generator | Web, Mobile |
| 3 | Flashcard Generator | Web, Mobile |
| 4 | Ask Your Notes | Web, Mobile |
| 5 | Debate Room | Web, Mobile |
| 6 | Concept Mapper | Web, Mobile |
| 7 | Reverse Teacher | Web, Mobile |
| 8 | MCQ Generator | Web, Mobile |
| 9 | Leaderboard / Trophies | Web, Mobile |
| 10 | Time to Travel (time-travel scenario) | Web, Mobile |
| 11 | Puzzle Game | Web, Mobile |
| 12 | Interactive Unity 3D Factory Simulation and Aircraft Builder | Unity |
| 13 | Aircraft Cabin Layouts (4 options) | Unity |
| 14 | Aircraft Body Materials (8 options) | Unity |
| 15 | Educational Modules (3 modules) | Unity |
| 16 | Gemini-powered Scenario Grading and Evaluation | Backend |
| 17 | Cross-site Email Login and Score Syncing | Web, Mobile, Unity, Backend |

---

## Detailed Features

### 🧠 AI Study Lab

Ten AI modes in one place, scoped to the course you pick. Chat modes stream the AI's reply as it is written, and every mode can answer in **English or Roman Urdu**.

| Mode | What it does |
|---|---|
| **AI Personal Tutor** | Ask anything about the course and get tailored explanations |
| **Learning Path Generator** | A step-by-step study roadmap based on the course |
| **Flashcard Generator** | Auto-generated cards from the course; click a card to flip it |
| **Ask Your Notes** | Paste your own notes and get them checked and explained |
| **Debate Room** | Argue a position while the AI challenges you |
| **Concept Mapper** | The main ideas of a topic and how they branch |
| **Reverse Teacher** | You are the teacher; the AI asks curious questions |
| **Teach Back** | Explain a topic in your own words and get feedback |
| **Weakness Detector** | Uses your past quiz mistakes to find what to revise |
| **Real-World Case Generator** | Work through a real-world case and answer the AI's questions |

### 📝 MCQ Generator and quizzes
- Generate a quiz from a course, with selectable length (3, 5, 10 or 15 questions).
- **Highlight-to-ask helper:** select any text in a lesson to get an analogy, an example, or a quick MCQ quiz generated from that text.
- Full quiz history, which also feeds the Weakness Detector.

### ⏳ Time to Travel (Time-Travel Simulation)
Travel back to a past aviation accident (for example, 1940 in strong winds). Your mission is to **find what went wrong and prevent it**. "Don't fly that day" is not an accepted answer.

- Scenarios are **topic-based** and stay within the syllabus. They are only revealed when you start.
- Answer by **typing or by voice**; voice is transcribed to text on the backend.
- You get **3 attempts** per scenario, each scored out of 100:
  - **Cause**: 40 points
  - **Solutions**: 40 points
  - **Reasoning**: 20 points
- Every attempt is graded by Gemini (see [Gemini-powered Scenario Grading](#-gemini-powered-scenario-grading-and-evaluation)).
- Full attempt history with score bars.

### 🧩 Puzzle Game
One key term from the courses every day. Guess the whole word; each wrong guess unlocks a more obvious clue. Fewer guesses earn more points. Streaks and stats are tracked.

### 🏆 Leaderboard and Trophies
- **Leaderboard** of top learners by points.
- **Streaks, points and badges** (First Steps, Course Finisher, On a Roll, Week Warrior, Rising Star, Scholar).
- **Verified certificates:** finish every page of a course, claim the certificate, download it as a PDF, and let anyone check it on the public `/verify/CODE` page.

### 🛠️ Project Lab
Real project briefs per course. Students submit their work and request an **AI review**; submissions and past reviews are kept.

### 🏭 Interactive Unity 3D Factory Simulation and Aircraft Builder
A hands-on 3D factory where students design and assemble their own aircraft instead of only reading about one. It signs in with the same WingLabs account and syncs scores to the same backend.

**Aircraft Cabin Layouts**

| Layout |
|---|
| Economy Dense |
| Standard Mixed |
| Business / VIP |
| Cargo Palletized |

**Aircraft Body Materials**

| Material |
|---|
| Standard Aluminum |
| Lightweight Composite |
| Reinforced Cargo Alloy |
| Matte Stealth / Thermal |
| Gloss Airline Livery |
| High-Reflectivity White |
| Weathered Fleet |
| Executive Metallic |

**Educational Modules**

| Module |
|---|
| Aircraft Components |
| Forces & Motion |
| Flight & Envelope |

### 🤖 Gemini-powered Scenario Grading and Evaluation
Student answers to simulation scenarios are sent to the backend, which asks the **Gemini API** to grade them against marking criteria (cause, solutions, reasoning). Students get a score out of 100 plus written feedback they can use on their next attempt. The same Gemini integration powers the Study Lab, MCQ generation and project reviews.

### 🔐 Cross-site Email Login and Score Syncing
- Register and log in with **email and password** (optional **Google sign-in**, forgot and reset password, and change password in Profile).
- The same account works on the **web app, mobile app and Unity simulation**.
- Points, scores, streaks and certificates are stored in **PostgreSQL** (Supabase-compatible) behind the **FastAPI** backend, so progress earned on one site shows up on the others.

### 🌍 Accessibility
- **Bilingual AI:** English and **Roman Urdu** toggle for AI responses.
- Fully responsive, dark aviation-tech theme that matches the mobile app.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Web frontend | React 18, Vite 5, React Router 6 |
| Web UI | Custom CSS theme, Lucide icons, `react-markdown` + `remark-gfm` |
| Mobile | Flutter |
| 3D simulation | Unity |
| Backend | FastAPI, SQLAlchemy, Alembic |
| Database | PostgreSQL (Supabase-compatible) |
| AI | Google Gemini API (via the backend) |
| Voice | Browser `MediaRecorder`, then backend transcription endpoint |
| Auth | JWT bearer token, optional Google Identity Services |

---

## Architecture

```
┌────────────────────┐
│  React web app     │ ──┐
│  (this repo)       │   │
├────────────────────┤   │        ┌────────────────────┐        ┌───────────────┐
│  Flutter mobile    │ ──┼─ REST ─►  FastAPI backend   │ ─────► │  Gemini API   │
│  app               │   │        │  /api/v1           │        │  (AI + grading)│
├────────────────────┤   │        ├────────────────────┤        └───────────────┘
│  Unity 3D factory  │ ──┘        │  PostgreSQL        │
│  simulation        │            │  (users, scores)   │
└────────────────────┘            └────────────────────┘
```

All three clients call the **same API** with the **same email login**, which is what keeps progress and scores in sync.

---

## Getting Started (Web App)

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
- `GEMINI_API_KEY` set (needed for all AI features and scenario grading)
- `CORS_ORIGINS` including `http://localhost:5173`

Without a Gemini key the AI features show a friendly "AI is busy" message instead of crashing.

### Mobile and Unity
The Flutter app and the Unity simulation live in their own repositories and use the same backend URL and the same login. Point them at the same API base to get synced scores.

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
   └─ pages/              Home, Courses, Lesson, Quiz, StudyLab, Projects,
                          Certificates, Puzzle, TimeTravel, Leaderboard, Profile,
                          Login, Register, ForgotPassword, ResetPassword, VerifyCertificate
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
| Puzzle Game | `GET /puzzle/today`, `POST /puzzle/guess`, `GET /puzzle/stats` |
| Time to Travel | `GET /simulation/time-travel/topics`, `POST .../start`, `POST .../transcribe`, `POST .../sessions/{id}/attempts`, `GET .../attempts` |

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
- More Time to Travel scenarios across more topics
- More aircraft types, cabin layouts and materials in the Unity builder
- More languages for AI responses

---

## Team

| Name | Role |
|---|---|
| *Muhammad Asher Sajid Sheikh* | Team lead, AI features | Unity 3D simulation |
| Maira Asghar| Backend (FastAPI + PostgreSQL), AI simulation features |
| *Daniyal Akhtar* | Web frontend, Mobile app |

---

<p align="center">Made with ☕ for the hackathon · <b>WingLabs AI</b></p>
