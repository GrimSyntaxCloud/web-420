# WEB 420 RESTful APIs

Historical Node.js / Express / MongoDB coursework covering composers, people, customer purchases, user sessions and sports teams. The current entry point enables the team routes and Swagger documentation at `/api-docs`; other exercise routes remain in the source.

## Maintenance status

This repository stays available for possible recovery of its REST API examples. It is not the backend for the current portfolio demos. The dependency stack is maintained on Node 22, Express 5 and Mongoose 9. The API is deliberately local-only and remains historical coursework, not a production service. The original exercise modules are retained; the default application only mounts team routes. Swagger uses the checked-in team specification in `docs/team-openapi.json`. The old source annotations are preserved as coursework.

## Database configuration

The application reads `MONGODB_URI` from the server environment and stops if it is missing. `.env.example` contains only a local, disposable database URL. The startup script does not load `.env` automatically: set the environment variable through your development environment before using `npm start`. Startup binds to loopback only; use a disposable local database. Do not expose this unauthenticated exercise publicly.

## Verification

Use Node 22 and run `npm ci`, `npm audit --audit-level=low`, and `npm test`. Tests start a disposable MongoDB memory-server bound to loopback; they do not use your configured database. `npm run dev` uses Node’s built-in watch mode. Never put a real database password in tracked source, a README, or a client-side bundle.

A hardcoded connection string was removed from the current source. Its credential must be revoked in the owning MongoDB Atlas account because previous commits still contain it. This source change does not revoke the credential or rewrite Git history. No connection to that database was attempted.

## Contributors

- Richard Krasso
- Andres Macias
