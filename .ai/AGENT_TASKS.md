# Agent Tasks — primary handoff artifact

Legend: owner `agent` (AI) or `human`; status `now` / `next` / `blocked` / `done`.

## Now

- **ID:** FULL-001 — **Title:** Phase A foundation — decisions, models, mock JSON, core services, repositories, shared components
  - **Owner:** agent
  - **Status:** now
  - **Notes:** Execute steps 1–6 of the master plan in order; commit each step. Decisions ADR-010..016 recorded.
  - **Files touched:** `.ai/*.md`, `src/app/**/models/**`, `src/assets/mock/*.json`, `src/app/core/**`, `src/app/features/*/services/**`, `src/app/shared/components/**`

## Next (prioritised)

1. **ID:** FULL-002 — **Title:** Phase B — create 9 NgRx slices and wire effects to repositories
   - **Owner:** agent / status: next — register slices feature-scoped; document all in `STATE_MAP.md`.
2. **ID:** FULL-003 — **Title:** Phase C — client blog (layout, home, list, detail, archives, search, static pages, 404, newsletter)
   - **Owner:** agent / status: next — published posts only; lazy-load under `/`.
3. **ID:** FULL-004 — **Title:** Phase D — admin (layout, login, dashboard, posts CRUD, taxonomy, comments, media, users, settings, profile, activity)
   - **Owner:** agent / status: next — guard `/admin/*`; confirm dialogs on destructive actions.
4. **ID:** FULL-005 — **Title:** Phase E — polish, docs, build and tests
   - **Owner:** agent / status: next — loading/empty/error, responsive, a11y, all `.ai/*.md`, README, docs green build.
5. **ID:** PHASE5-001 — **Title:** Real Laravel/Node API and real authentication
   - **Owner:** human (backend) + agent (integration) / status: next — implement `.ai/API_CONTRACT.md`, flip `useMockApi`, replace `AuthService`.
6. **ID:** CI-001 — **Title:** Add the missing Angular `lint` target
   - **Owner:** agent / status: next — `npm run lint` exists in CI but `angular.json` has no lint target.

## Blocked

- **ID:** PHASE5-000 — **Title:** Backend stack decision (Laravel vs Node.js)
  - **Owner:** human / status: blocked — needed before HTTP repositories and real auth.
- **ID:** UPLOAD-001 — **Title:** Real file upload/storage
  - **Owner:** human / status: blocked — media library uses simulated upload until storage exists.

## Done (Phase 3 structural refactor)

| ID | Title | Owner | Status | Date | Notes | Files touched |
| --- | --- | --- | --- | --- | --- | --- |
| REF-001..015 | Structural refactor to feature-based repo | agent | done | 2026-12-16 | Barrels, aliases, lazy routes, feature-scoped store, 8 `.ai` files, docs, green build/tests | `src/app/**`, `.ai/**`, `docs/**` |
