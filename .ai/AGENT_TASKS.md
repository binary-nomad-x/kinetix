# Agent Tasks — primary handoff artifact

Legend: owner `agent` (AI) or `human`; status `now` / `next` / `blocked` / `done`.

## Now

- **ID:** AUDIT-001 — **Title:** Blank-screen / empty-folder report — audit, repairs and re-verification
  - **Owner:** agent
  - **Status:** done → see `.ai/DIAGNOSIS.md` (13 fixes: scripts, empty dirs/files, returnUrl guard, terms page, pipes/utils, post-meta + related posts, activity log page, bulk delete, dark mode, sidebar/topbar extraction)
  - **Notes:** Production + dev builds green, tests 2/2, `ng serve` smoke test 200 on `/`, `/blog`, `/admin`, mock JSON.

## Next (prioritised)

1. **ID:** FULL-006 — **Title:** Client UX hardening — loading spinners on every async page, meta title updates, image error fallbacks
   - **Owner:** agent / status: next.
3. **ID:** PHASE5-001 — **Title:** Real Laravel/Node API and real authentication
   - **Owner:** human (backend) + agent (integration) / status: next — implement `.ai/API_CONTRACT.md`, flip `useMockApi`, replace `AuthService`.
4. **ID:** CI-001 — **Title:** Add the missing Angular `lint` target
   - **Owner:** agent / status: next — `npm run lint` exists in CI but `angular.json` has no lint target.

## Blocked

- **ID:** PHASE5-000 — **Title:** Backend stack decision (Laravel vs Node.js)
  - **Owner:** human / status: blocked — needed before HTTP repositories and real auth.
- **ID:** UPLOAD-001 — **Title:** Real file upload/storage
  - **Owner:** human / status: blocked — media library uses simulated URL-based upload until storage exists.

## Done

| ID | Title | Owner | Status | Date | Notes | Files touched |
| --- | --- | --- | --- | --- | --- | --- |
| REF-001..015 | Structural refactor to feature-based repo | agent | done | 2026-12-16 | Barrels, aliases, lazy routes, feature-scoped store, 8 `.ai` files, docs, green build/tests | `src/app/**`, `.ai/**`, `docs/**` |
| FULL-001 | Phase A foundation — decisions, models, mock JSON, core services, repositories, shared components | agent | done | 2026-12-16 | Commits `1ac3fc1`…`9e3cd4f`; ADR-010..016 | `.ai/**`, `src/assets/mock/**`, `src/app/core/**`, `src/app/shared/components/**` |
| FULL-002 | Phase B — 9 NgRx slices with entity adapters, effects wired to repositories | agent | done | 2026-12-16 | Commit `6505817`; slices registered in `app.config.ts`; store barrels flattened | `src/app/features/*/store/**` |
| FULL-003 | Phase C — client blog (layout, home, list, detail, archive, facets, search, static, 404, newsletter, comments) | agent | done | 2026-12-16 | Commit `c319432`; published-only data via `BlogDataService`; root wildcard moved out of blog children | `src/app/features/blog/**` |
| FULL-004 | Phase D — guarded admin (layout, login, dashboard, posts CRUD, taxonomy, comments moderation, media, users, settings, profile) | agent | done | 2026-12-16 | Commit `241e979`; `AuthGuard` on layout, `RoleGuard` on users; confirm dialogs on destructive actions | `src/app/features/admin/**` |
| AUDIT-001 | Blank-screen / empty-folder audit + repairs | agent | done | 2026-12-16 | `.ai/DIAGNOSIS.md`; scripts standardised, 11 empty dirs + 3 empty files removed, returnUrl guard, terms page, pipes/utils, post-meta + related-posts, activity log, bulk delete, dark mode | `package.json`, `src/app/**`, `.ai/DIAGNOSIS.md` |
| BLANK-001 | Runtime blank screen — NullInjectorError at bootstrap | agent | done | 2026-12-16 | Root cause + proof in `.ai/BLANK_SCREEN_DIAGNOSIS.md`; concrete repositories registered in `REPOSITORY_PROVIDERS`; verified in headless Chrome + `scripts/verify-rendering.mjs` (0 console errors, screenshots in `.ai/screenshots/`) | `core/providers/repositories.provider.ts`, `scripts/verify-rendering.mjs` |
