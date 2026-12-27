# AI Project Handoff

This folder is a quick handoff for another coding assistant. Read the files in this order:

1. [Project map](PROJECT_MAP.md) for architecture, important data paths, and repository constraints.
2. [Current status](CURRENT_STATUS.md) for active work, recent decisions, known issues, and likely next tasks.
3. [Run and verify](RUN_AND_VERIFY.md) for local development, tests, builds, and upload/deploy workflow.

## Handoff rules

- Read the current source before editing. Some older repository docs describe earlier implementations.
- The default Home route (`/`) is production-facing. The beta route (`/beta_home`) is a separate design sandbox; keep beta presentation changes isolated to `src/pages/BetaHome.tsx` and `src/styles/beta-home.css` unless a shared behavior is explicitly requested.
- Do not bulk-modify existing uploaded/verified EPUB courses unless the user explicitly requests a migration.
- Prefer focused tests and `pnpm run build` after source changes.
- Do not deploy unless explicitly asked.
- Preserve the project's current upload and deployment workflows; do not create ad-hoc import/deploy scripts.
