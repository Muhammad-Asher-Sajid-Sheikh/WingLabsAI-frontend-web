# WingLabs AI: Web (React)

React website for the WingLabs AI LMS. It talks to the FastAPI backend (`/api/v1`).

## Requirements
- Node.js 18 or newer
- The WingLabs backend running (default `http://localhost:8000`)

## Run it
```bash
npm install
cp .env.example .env      # Windows PowerShell: copy .env.example .env
npm run dev               # opens http://localhost:5173
```
Open the site at **http://localhost:5173** (use `localhost`, not `127.0.0.1`: the backend only allows the origins listed in its `CORS_ORIGINS`).

## Settings (`.env`)
| Variable | Meaning | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL, no trailing slash | `http://localhost:8000/api/v1` |

When you deploy the site, add its address to `CORS_ORIGINS` in the **backend** `.env`, for example `CORS_ORIGINS=https://learn.example.com`.

## Build for production
```bash
npm run build     # output in dist/
npm run preview   # test the built site locally
```
The site uses browser routing. Your host must send every unknown path to `index.html` (Netlify: a `_redirects` file with `/* /index.html 200`; Nginx: `try_files $uri /index.html;`).

## What is included
| Page | Backend calls |
|---|---|
| Register / Log in | `POST /auth/register`, `POST /auth/login`, `GET /profile` |
| Home dashboard | `GET /progress/summary`, `GET /progress/activity` |
| Courses, course page, lessons | `GET /courses`, `GET /courses/{slug}`, `GET /courses/pages/{id}`, `POST /courses/{slug}/enroll`, `POST /progress/pages/{id}/read` |
| Highlight AI helper, ask the tutor | `POST /ai/analogy`, `/ai/example`, `/ai/quiz-from-text`, `/ai/ask` |
| Quiz | `POST /quiz/start`, `POST /quiz/{id}/submit`, `GET /quiz/history` |
| AI Study Lab (tutor, case, debate, teach back, reverse teacher, roadmap, weak spots, notes, flashcards, concept map) | `POST /ai/lab`, `POST /ai/lab/stream` |
| Project Lab | `GET /projects`, `POST /projects/{id}/submit`, `GET /projects/{id}/submissions`, `POST /projects/submissions/{id}/review` |
| Certificates (claim, download PDF) and public `/verify/CODE` page | `GET/POST /certificates...` |
| Daily Puzzle | `GET /puzzle/today`, `POST /puzzle/guess`, `GET /puzzle/stats` |
| Time Travel (typed or spoken answers) | `GET /simulation/time-travel/topics`, `.../start`, `.../transcribe`, `.../sessions/{id}/attempts`, `.../attempts` |
| Leaderboard | `GET /progress/leaderboard` |
| Profile, badges, quiz history | `PATCH /profile`, `GET /progress/summary`, `GET /quiz/history` |

## Project layout
```
src/
  api/client.js      fetch wrapper: token, errors, 401 handling, streaming
  api/api.js         one function per backend endpoint
  context/           login state (AuthContext)
  components/        Layout, Icon, Markdown, small UI pieces
  pages/             one file per screen
  styles.css         theme (colours match the mobile app)
```
To add a new backend call, add a function in `src/api/api.js`, then use it with `useAsync(() => yourCall(), [])` in a page.

## Notes
- The token is kept in `localStorage`. If it expires or is rejected (401), the user is logged out automatically.
- The AI features need `GEMINI_API_KEY` on the backend. Without it they show a friendly "AI is busy" message. The backend allows 12 AI calls per minute per user.
- The backend has no "change password" or Google sign-in endpoint yet, so the website has neither.
