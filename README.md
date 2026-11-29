# Jal-Sanchaee-Navachar

<p align="center">
  <img src="frontend/public/logo.svg" alt="Jal Sanchaee Navachar logo" width="88" />
</p>

<h3 align="center">Plan water use with greater clarity.</h3>

<p align="center">
  <a href="https://jal-sanchaee-navachar-web.vercel.app/"><strong>🌐 Live Demo</strong></a>
  ·
  <a href="https://github.com/omjoshi-2307/Jal-Sanchaee-Navachar">Source Code</a>
</p>

<p align="center">
  A water-first irrigation planning workspace that helps users create baseline irrigation estimates from field details, review local weather context, and keep their schedules organized.
</p>

<p align="center">
  <a href="https://github.com/omjoshi-2307/Jal-Sanchaee-Navachar/actions/workflows/node-ci.yml"><img src="https://github.com/omjoshi-2307/Jal-Sanchaee-Navachar/actions/workflows/node-ci.yml/badge.svg" alt="Node.js CI" /></a>
  <img src="https://img.shields.io/badge/Frontend-React%2019-149ECA" alt="React 19" />
  <img src="https://img.shields.io/badge/Build-Vite-646CFF" alt="Vite" />
  <img src="https://img.shields.io/badge/Backend-Node.js-43853D" alt="Node.js" />
  <img src="https://img.shields.io/badge/Database-Firestore-FFCA28" alt="Firestore" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
</p>

---

## Overview

**Jal-Sanchaee-Navachar** is a web-based irrigation planning application built around a simple goal: make field-level water planning easier to understand and manage.

Users can sign in, enter field and crop information, generate a baseline irrigation estimate, review nearby forecast context, and revisit saved schedules. The application combines a React workspace, a Node.js API, Firebase Authentication, Cloud Firestore, and weather data from Open-Meteo.

> **Important:** The irrigation output is a preliminary fixed-factor estimate. It is not a scientifically validated agronomic recommendation, and forecast rainfall is shown as context rather than automatically deducted from the calculated water requirement. Always verify irrigation decisions against local agricultural guidance, soil moisture, crop stage, and field conditions.

## Features

- **Account access** — Email/password and Google sign-in through Firebase Authentication.
- **Irrigation planning** — Submit field area, unit, crop, season, soil type, water availability, and selected water sources.
- **Baseline schedule generation** — Generate an estimate through the backend API using the project's crop, season, and soil factors.
- **Weather context** — Retrieve a local forecast from Open-Meteo using browser geolocation, when permission and service availability allow.
- **Schedule history** — Retrieve saved irrigation schedules from the signed-in user's Firestore subcollection.
- **Workspace tools** — Dedicated dashboard, profile, history, settings, support, automation, analysis, and notification views.
- **Support enquiries** — Save support requests to the signed-in user's Firestore account.
- **Responsive water-themed interface** — A blue, water-inspired visual system with a glass-style navigation header.

Some workspace preferences and reminders are stored locally in the browser. They are not presented as cross-device cloud-synchronised records.

## Application flow

1. Sign in or create an account.
2. Open the irrigation planner.
3. Enter the field and crop details and select available water sources.
4. Generate the baseline estimate. The frontend sends the request to the authenticated backend.
5. Review the estimate and any available forecast context.
6. Revisit saved schedules from History.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| Styling and interaction | CSS, Tailwind CSS, Framer Motion, Lucide React |
| Data visualisation and maps | Recharts, Leaflet, React Leaflet |
| Backend | Node.js, native HTTP server |
| Authentication | Firebase Authentication |
| Persistence | Cloud Firestore |
| Weather | Open-Meteo Forecast API |
| Testing and quality | Node.js test runner, ESLint, Vite production build |
| CI | GitHub Actions |

## Repository structure

```text
Jal-Sanchaee-Navachar/
├── .github/
│   └── workflows/
│       └── node-ci.yml
├── backend/
│   ├── tests/
│   ├── firebaseRest.js
│   ├── http-server.js
│   ├── index.js
│   ├── irrigation-calculator.js
│   └── serverConfig.js
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── firebase/
│       ├── pages/
│       ├── routes/
│       └── services/
├── firestore.rules
├── firebase.json
├── LICENSE
└── README.md
```

## Getting started

### Prerequisites

- Node.js **22.12 or later**
- npm
- A Firebase project
- Firebase Authentication enabled for **Email/Password** and/or **Google**
- Cloud Firestore enabled in the same Firebase project

### 1. Clone the repository

```bash
git clone https://github.com/omjoshi-2307/Jal-Sanchaee-Navachar.git
cd Jal-Sanchaee-Navachar
```

### 2. Install dependencies

Install the frontend and backend dependencies separately:

```bash
cd frontend
npm ci
```

In a second terminal:

```bash
cd backend
npm ci
```

### 3. Configure Firebase

1. Create or select a Firebase project in the [Firebase Console](https://console.firebase.google.com/).
2. Register a Web App and copy its Firebase web configuration.
3. Update the Firebase configuration in `frontend/src/firebase/config.js` with your project's web app values.
4. Enable the sign-in providers you intend to use: Email/Password and Google.
5. Enable Cloud Firestore.

The Firebase web configuration is client-side project configuration; it is not a substitute for securing data. Keep server credentials and private keys out of the frontend and repository.

### 4. Configure environment variables

Create the frontend environment file:

```bash
cd frontend
cp .env.example .env
```

Create the backend environment file:

```bash
cd backend
cp .env.example .env
```

**`frontend/.env`**

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**`backend/.env`**

```env
PORT=5000
FIREBASE_API_KEY=your-firebase-web-api-key
FIREBASE_PROJECT_ID=your-firebase-project-id
ALLOWED_ORIGINS=http://localhost:5173
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the backend API used by the frontend |
| `PORT` | Port on which the backend listens; defaults to `5000` |
| `FIREBASE_API_KEY` | Firebase Web API key used by the backend for Firebase token verification |
| `FIREBASE_PROJECT_ID` | Firebase project ID used for Firestore operations |
| `ALLOWED_ORIGINS` | Comma-separated list of exact browser origins allowed by the API |

For production, set `VITE_API_BASE_URL` to your deployed API URL and configure `ALLOWED_ORIGINS` with the exact deployed frontend origin(s), without trailing slashes. Do not put private keys, service-account credentials, or server-only secrets in any `VITE_*` variable.

### 5. Start the application

Start the backend in one terminal:

```bash
cd backend
npm run server
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## API

The backend exposes the following endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Basic API health check |
| `POST` | `/api/generate-schedule` | Generate and persist an authenticated irrigation estimate |

The schedule endpoint expects a Firebase ID token in the `Authorization: Bearer <token>` header. The backend verifies the token and derives the Firestore user path from the verified identity; it does not trust a user ID supplied by the browser.

## Firestore security

The repository includes [`firestore.rules`](firestore.rules) as a starting ruleset. It scopes user documents, irrigation schedules, and support enquiries to the authenticated user's UID.

Before deploying:

1. Review the rules against the exact data your application writes and reads.
2. Deploy the rules to the Firebase project you configured.
3. Test access using Firebase Emulator Suite or a non-production test project.
4. Confirm that one authenticated user cannot read or modify another user's records.

Do not replace these rules with permissive public access rules.

## Weather and estimate limitations

- Weather context is requested from the [Open-Meteo Forecast API](https://open-meteo.com/).
- The browser requests location permission to retrieve a forecast for the user's current coordinates.
- If geolocation or the weather service is unavailable, the baseline estimate can still be generated; the interface reports that forecast context could not be retrieved.
- Forecast precipitation is displayed as contextual information. It is **not** automatically subtracted from the baseline irrigation estimate.
- The calculator uses fixed crop, season, and soil factors. It does not replace field measurements, expert advice, or a validated crop-water model.

## Quality checks

Run the frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

Run the backend test suite:

```bash
cd backend
npm test
```

The GitHub Actions workflow runs the repository's automated Node.js CI checks for supported changes.

## Security notes

- Keep `.env` files out of version control.
- Never commit Firebase service-account private keys or other server secrets.
- Use exact production origins in `ALLOWED_ORIGINS`.
- Deploy and verify Firestore Security Rules before using real user data.
- Keep Firebase Authentication providers and Firestore configuration aligned with the project environment.

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with care for more thoughtful water planning.
</p>
