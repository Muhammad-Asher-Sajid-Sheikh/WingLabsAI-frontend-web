# WingLabs Web Frontend

The React + Vite web frontend for **WingLabs**, an interactive learning platform featuring courses, quizzes, study labs, leaderboards, certificates, and embedded project labs.

## Features

- **Authentication:** Email/password login, registration, Google Sign-In, and forgot/reset password flows
- **Learning:** Courses, course details, lessons, and AI Study Lab
- **Practice:** Project Lab (with embedded itch.io WebGL game), Daily Puzzle, and Time Travel
- **Progress:** Leaderboard, Certificates (with verification), and user Profile

## Tech Stack

- **Framework:** React + Vite
- **Routing:** React Router (`react-router-dom`)
- **Backend API:** FastAPI (separate repository)

## Project Structure

```text
winglabs-web/
├── public/
│   └── favicon.svg
├── src/
│   ├── api/            # API client and endpoint helpers
│   ├── components/     # Reusable UI, layout, icons, and auth components
│   ├── context/        # AuthContext
│   ├── pages/          # Application views (Courses, Projects, Profile, etc.)
│   ├── App.jsx         # Routes and app shell
│   ├── config.js       # Environment & API base URL configuration
│   ├── hooks.js
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── vite.config.js
