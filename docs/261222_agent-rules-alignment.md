# Agent rules alignment

On 2026-12-22 the agent and PR rules of `raisinbran/Photo-Mapper` and `raisinbran/scrb` were ported into this repository: `AGENTS.md`, `docs/261222_agent-allocation.md`, `docs/261222_pr-review-standard.md`, `.github/pull_request_template.md` and the attribution-stripping workflow with its script and tests. Where the two repos said the same thing the rule appears once. Photo-Mapper's wording wins where they differ, because it is the later and more complete set. Studio's own rules stay in `portfolio-studio/AGENTS.md`.

## Adapted

| Rule | Change | Reason |
| --- | --- | --- |
| Review standard | Condensed from about 33 KB to one page; kept authors' duties, statuses, scope, late-finding classes, re-review, owner overrule and clean update merge | Small PR. The Scribe review rules are the short form and agree with it. |
| Conditional approval | Counts as `APPROVED` once all CI passes at its head, with no second review comment | Owner decision, 2026-12-23. Photo-Mapper's text asks the reviewer to post a new `APPROVED` |
| Pre-review record | Dropped the "Lessons read" and "Admission (renderer call, handler, COMMANDS, capability)" items | No `review-lessons.md` exists here and the admission list is Tauri-specific. |
| Opus for critical work | Examples changed to Electron main process, IPC, saves, deletes and packaging | Studio is Electron, not Tauri and Rust. |
| Placeholder controls | Kept the greyed-out rule without the link to a design guide section | Photo-Mapper and Scribe both cite their own design guides, which do not apply here. |
| Privacy rule | Reworded around unpublished photographs and private originals | This repo publishes photographs on purpose. |
| Strip-attribution script | Copied unchanged with its tests; the workflow reads the script from the default branch, so it does nothing until this PR merges | Same behavior as Photo-Mapper. |
| Tests for the script | Added as a job in `portfolio-validation.yml` | Photo-Mapper runs them in its repository-checks workflow, which this repo does not have. |
| Worktree cleanup | Kept, with the Scribe wording about `node_modules` | Studio also has a large `node_modules`. |

## Skipped

| Rule | Reason |
| --- | --- |
| Photo-Mapper app rules: Scribe design guide for UI, colours only in `tokens.css`, `src/lib/api.ts` boundary, `COMMANDS` and capabilities, CSP, Rust owns paths, one SQLite connection, schema versions, fixture data, test-photo generator, `PHOTO_MAPPER_PROFILE` | Specific to the Tauri and Rust app. Studio's Electron, theme and IPC rules are already in `portfolio-studio/AGENTS.md`. |
| Scribe app rules: Electron security settings, `packages/contracts/` approvals, UI and backend folder ownership, location onboarding flag | Specific to Scribe's code layout. The Electron sandbox rule already exists in `portfolio-studio/AGENTS.md`. |
| Privacy gate, pre-push hook, publication controls, issue handoff publisher | A large tool set built around Photo-Mapper's location data and API-push policy. Would not fit a small PR. Can follow separately if wanted. |
| `changes/` notes and the versioning rules | There is no versioned app release process here yet. |
| `dist-build.yml`, `app-checks.yml` | Photo-Mapper build and test workflows. |
| Pinning dependencies and committing lockfiles, no binary assets in Git | Already covered for Studio, and this repo holds photographs by design. |
| Review record and the measurement and adoption sections of the review standard | Need a review history this repo does not have; the standard calls them a proposed target. |
| `scribe-alignment.md` | Describes Photo-Mapper against Scribe, replaced by this file. |
| Scribe usage log, incident register, quota reporting gate, failure reporting, gate STATUS page, gate evidence retention, `common-rules.md` Codex brief, transcript and recording confidentiality | Scribe-only processes. Photo-Mapper itself did not adopt the usage log, incidents or gates (owner decision of 2026-12-08). |
| Dated quota snapshots | Stale numbers would mislead. Photo-Mapper omits them too. |
