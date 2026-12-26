# Secure Examination System

A college project for running quizzes and coding exams on Windows. Teachers will prepare assessments, monitor sessions and review results through a web dashboard. Administrators will manage users and academic records.

**Phase 0** covers repository organization only. There are no runnable apps, dependencies or database migrations yet.

## Ownership and technology

| Owner | Area | Planned stack |
| --- | --- | --- |
| Dhruv | [Student desktop](student-desktop/README.md) | Flutter, Dart, Windows native APIs, Monaco Editor, WebView2 |
| Ayush | [Teacher and admin dashboard](teacher-dashboard/README.md) | React.js, Vite, TypeScript, Tailwind CSS |
| Het | [Backend](backend/README.md) | Node.js, Express.js, TypeScript, JWT, bcrypt, Socket.IO |
| Het | [Database](database/README.md) | PostgreSQL, Prisma |

## Planned architecture

Both clients will call the Express API for exam data and submissions. Socket.IO will carry live session updates. The backend will authorize requests, use Prisma to access PostgreSQL and keep integration credentials off client devices.

- Judge0 will execute submitted code. Gemini API will support question drafting.
- Cloudflare R2 will store files. ExcelJS and PDFKit will generate reports.
- Docker will package server services. Deployment configuration belongs in `deployment/`.

## Working together

Maintain each application with its own dependencies, configuration and tests. Agree on API payloads, socket events, schemas, constants and synthetic examples in `shared/` before changing either client. Keep requirements, diagrams, test plans and college deliverables in `documentation/`. GitHub workflows and issue templates belong in `.github/`.

Start with the [contribution guide](CONTRIBUTING.md) and your module README. Each module has a placeholder-only `.env.example`. Keep local values in ignored files. Client configuration is public.

## Next milestone

Agree on a health endpoint and a sample event, initialize each project independently and verify connectivity from both clients to the API and from the API to a local database.
