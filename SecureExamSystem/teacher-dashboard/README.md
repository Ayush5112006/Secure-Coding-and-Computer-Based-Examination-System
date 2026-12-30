# Teacher and admin dashboard

Ayush owns the React.js application built with Vite, TypeScript and Tailwind CSS.

Organize screens in `src/pages/`, navigation in `src/routes/` and shared presentation in `src/layouts/` and `src/components/`. Keep API and Socket.IO access in `src/services/`. Use the contracts in [shared](../shared/) for client types and test fixtures.

## Week 1 and 2 demo

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` from this directory. Open the local URL printed by Vite. Use Dev role for the admin view. The demo needs no credentials or environment files. All data is synthetic and saved drafts are local to the browser origin.

Run `npm run typecheck`, `npm run lint`, `npm run build` and `npm test`. Tests require installed Google Chrome and use port 5187. They refresh the screenshots under docs/evidence. The production build excludes the development demo until real authentication is available.

Read the [requirements](docs/week-01-requirements.md), [dashboard verification](docs/week-02-dashboard.md) and [API proposal](docs/exam-api-proposal.md).
