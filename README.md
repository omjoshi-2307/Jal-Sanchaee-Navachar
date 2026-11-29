# JalSanchaeeNavachar

A React and Vite irrigation-planning application (`frontend/`) with an independent Node.js API (`backend/`), Firebase Authentication/Firestore integration, and Open-Meteo weather data.

## Prerequisites

- Node.js 22.12+ and npm
- A Firebase project with Email/Password or Google Authentication enabled
- Firestore enabled for the same Firebase project

## Project structure

- `frontend/` — React 19 + Vite web application
- `backend/` — Node.js HTTP API, irrigation calculator, Firebase token verification, and tests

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

## Configure environment

Create `frontend/.env` from `frontend/.env.example` and `backend/.env` from `backend/.env.example`.

- `VITE_API_BASE_URL` is the API base URL used by the browser.
- `FIREBASE_API_KEY` is the Firebase web API key used for Firebase Auth token lookup. It is project configuration, not a service-account secret.
- `FIREBASE_PROJECT_ID` identifies the Firestore project.
- `ALLOWED_ORIGINS` is a comma-separated exact-origin allowlist, with no trailing slash.

Never put service-account private keys or other server credentials in a `VITE_*` variable or commit them to Git.

## Run locally

Start the API in one terminal:

```bash
cd backend
npm run server
```

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

The API listens on port `5000` by default. The schedule endpoint requires a valid Firebase ID token in the Authorization Bearer header. The server derives the Firestore user path from the verified token; it does not trust a client-supplied user ID.

## Firestore security rules

The schedule endpoint writes to `users/{uid}/irrigationSchedules/{documentId}` using the caller's Firebase ID token. Firestore Security Rules must allow authenticated users to create documents only in their own schedule subcollection, and must deny cross-user access. Review and deploy rules in the Firebase Console before production use. Do not use permissive public rules.

## Useful endpoints

- `GET /api/health` — basic API health response
- `POST /api/generate-schedule` — authenticated schedule generation and persistence

## Quality checks

Frontend (`cd frontend`):

```bash
npm run lint
npm run build
```

Backend (`cd backend`):

```bash
npm test
```

Weather data is requested from Open-Meteo. The planner requires location access and a valid forecast, but it does not automatically reduce irrigation volumes based on rainfall. The calculator is a preliminary fixed-factor estimate, not a validated agronomic recommendation; verify decisions with local agricultural guidance and field conditions. The floating chat currently uses scripted demo replies, not a live AI model.
