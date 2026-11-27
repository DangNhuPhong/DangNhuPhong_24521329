# Lab 5 Exercise

Install dependencies in frontend and backend with `npm install`. Copy each `.env.example` to `.env` and configure the services. MongoDB must support change streams for realtime chat. Place three permitted demo videos in `frontend/public/videos` named `clip-1.mp4` through `clip-3.mp4`; 60 FPS source footage is needed for the performance measurement.

Run `node seedReels.js` in backend, then run `npm run dev` in both backend and frontend. Open http://localhost:5175. Firebase Authentication and Pusher credentials are needed for realtime chat. See CHECKPOINTS.md for actual verification results.
