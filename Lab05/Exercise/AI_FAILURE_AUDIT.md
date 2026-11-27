# AI Failure Audit

## npm initialization in the wrong directory

Running `npm init -y --prefix backend` from the Exercise directory created a package manifest in Exercise instead of backend. The subsequent command failed because backend/package.json did not exist. The unintended manifest was removed and `npm init -y` was rerun in the backend directory; the backend manifest was then committed in step 04.

## Firebase dependency compatibility

The latest Firebase packages reported that they require Node 24.12 or newer; this machine runs Node 22.18. Firebase 11 was installed instead. Frontend tests, lint and the production build subsequently passed. A real Firebase sign-in remains to be verified.
