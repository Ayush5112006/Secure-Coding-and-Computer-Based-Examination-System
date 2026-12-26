# Backend

Het owns the Node.js, Express.js and TypeScript API.

Group domain logic in `src/modules/`. Keep configuration, middleware, validation, background jobs and Socket.IO handlers in their respective folders. Plan for JWT authentication and bcrypt password hashing. Isolate Judge0, Gemini and Cloudflare R2 clients in `src/integrations/`. Reports will use ExcelJS and PDFKit.

Use the [database](../database/) Prisma schema as the single source for persistence. Coordinate API and event changes in [shared](../shared/). Keep integration tests in `tests/` and runtime logs local.

Phase 0 contains no server. Replace example values only in local configuration when initializing the service.
