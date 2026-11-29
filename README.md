# JalSanchaeeNavachar

A React and Vite irrigation-planning application (`frontend/`) with an independent Node.js API (`backend/`), Firebase/Firestore integration, and Open-Meteo weather data.

## Prerequisites

- Node.js 22.12+ and npm
- Access to the Firebase project configured by the application

## Project structure

- `frontend/` — React 19 + Vite web application
- `backend/` — Node.js HTTP API server, irrigation calculator, and unit tests

## Install dependencies

Install frontend and backend dependencies independently:

```bash
cd frontend
npm ci
```

```bash
cd backend
npm ci
```

## Run locally

Start the frontend in one terminal:

```bash
cd frontend
npm run dev
```

Start the API in a second terminal:

```bash
cd backend
npm run server
```

(`npm start` is also supported from `backend/`. If `backend/.env` is present, Node loads it via `--env-file-if-exists=.env`.)

The backend listens on port `5000` by default. The frontend irrigation service currently calls `http://localhost:5000/api`, so keep the default port unless the frontend API URL is updated as well.

Useful backend endpoints:

- `GET /api/health` — basic API health response
- `POST /api/generate-schedule` — generate and save an irrigation schedule

## Quality checks

Frontend (`cd frontend`):

```bash
npm run lint
npm run build
```

After a successful build, preview the production bundle with:

```bash
npm run preview
```

Backend (`cd backend`):

```bash
npm test
```

## Firebase and deployment notes

The current Firebase project configuration is defined in the frontend and backend source. Verify that it points to the intended Firebase project before running or deploying the application. Keep Firestore security rules restrictive and enforce user ownership on data operations; a Firebase web API key is project configuration, not an authorization mechanism.

Weather data is requested from Open-Meteo by the frontend.
