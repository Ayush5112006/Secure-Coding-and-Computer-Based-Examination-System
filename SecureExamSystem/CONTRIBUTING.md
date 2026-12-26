# Contributing

| Branch | Purpose |
| --- | --- |
| `main` | Stable project |
| `develop` | Combined development |
| `feature/dhruv-flutter` | Dhruv · Windows student app |
| `feature/ayush-react` | Ayush · teacher and admin dashboard |
| `feature/het-backend` | Het · API and database |

## Daily workflow

1. Start your feature branch from the latest `develop`. Sync with `develop` before integrating shared changes.
2. Keep commits focused on your module. For cross-module changes, agree on the contract in `shared/` with the affected owners first.
3. Open a pull request into `develop`. Describe the change, verification steps and any configuration or migration impacts. Ask affected owners to review.
4. Verify the combined project before promoting `develop` to `main` through a release pull request.

## Repository hygiene

Remove a folder's `.gitkeep` when adding its first tracked file. Keep generated builds, local secrets, logs, backups and real student records out of Git. Update example configuration with placeholders and record setup changes in the relevant README.
