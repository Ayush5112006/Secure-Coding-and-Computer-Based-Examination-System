# Database

Het owns the PostgreSQL schema and Prisma migration history.

Keep the Prisma schema in `prisma/` and commit reviewed migrations under `prisma/migrations/`. Use synthetic records in `seeds/`, maintenance utilities in `scripts/` and working data models in `diagrams/`. Publish the report version in [ER-diagram](../documentation/ER-diagram/).

Phase 0 contains no schema. During setup, configure the local database URL for Prisma and the backend. Verify migrations against a disposable database. Keep backups in the ignored `backups/` directory.
