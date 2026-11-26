# Lab 4 Homework

Student: Dang Nhu Phong — 24521329

## Modules

HW1: URL-driven photo/evidence gallery with a native dialog.
HW2: keyboard/pointer swipe queue, derived score and persistent LIFO Undo.
HW3: fictional dossier routes, synchronous Context form, derived matrix and SLA.

## Stack

React, Vite, React Router v7, Express 5, Mongoose 8 and MongoDB.

## Setup

Install dependencies separately in frontend and backend using npm install.
Copy backend/.env.example to backend/.env and set MONGODB_URI.
Start MongoDB or configure Atlas access for the current client.

Terminal 1: cd backend, then npm run dev.
Terminal 2: cd frontend, then npm run dev.
Open http://localhost:5174.

## Routes

/gallery?category=lab&photoId=lab1
/swipe
/dossier/himass
/dossier/tanvuu

## Checks

Frontend: npm test, npm run lint, npm run build.
Backend unit: npm test.
Backend HTTP: npm run test:api while the real server is running.
See CHECKPOINTS.md for measured results and AI_FAILURE_AUDIT.md for analysis.

## Demo limitations

There is no authentication. deckId is a browser demo identifier.
Case records are fictional classroom data; do not infer real allegations.
Clock offset is an estimate; server time is authoritative for submissions.
Client cancellation cannot roll back an already completed database write.
The Vite API proxy is for development; deployment needs API routing configuration.
Lighthouse scores and WCAG compliance must be verified rather than assumed.
