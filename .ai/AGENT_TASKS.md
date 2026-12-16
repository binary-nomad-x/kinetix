# Agent Tasks — primary handoff artifact

Legend: owner `agent` (AI) or `human`; status `now` / `next` / `blocked` / `done`.

## Now

_No active task — the refactor is complete and verified. Start with the first item under **Next**._

## Next (prioritised)

1. **ID:** PHASE4-001 — **Title:** Build the REST API described in `API_CONTRACT.md`
   - **Owner:** human (backend) + agent (integration)
   - **Status:** next
   - **Notes:** Choose Laravel or Node.js, implement `GET/POST/PUT/DELETE /api/posts`, then flip `environment.useApi` and remove `post.mock.ts`.
   - **Files touched (planned):** `src/environments/environment.ts`, `src/app/features/posts/services/post.service.ts`, backend repo
2. **ID:** NGRX-001 — **Title:** Connect posts pages to the NgRx slice
   - **Owner:** agent
   - **Status:** next
   - **Notes:** Dispatch `loadPosts` / `addPost` / `updatePost` / `deletePost` from pages; read `selectAllPosts` and `selectPostsError`. Add reducer/effect specs.
   - **Files touched (planned):** `src/app/features/posts/pages/**`, `src/app/features/posts/store/**`
3. **ID:** UI-001 — **Title:** Add loading, empty, error, and confirm-dialog shared components
   - **Owner:** agent
   - **Status:** next
   - **Notes:** Add stateless UI to `shared/components/` and replace inline table empty state / snackbar-only delete confirmation.
   - **Files touched (planned):** `src/app/shared/components/**`, `features/posts/pages/post-list/**`
4. **ID:** UI-002 — **Title:** Add pagination, search, and sorting to the post list
   - **Owner:** agent
   - **Status:** next
   - **Notes:** Depends on API query params in `API_CONTRACT.md`; add facade selectors before implementation.
   - **Files touched (planned):** `features/posts/pages/post-list/**`, `features/posts/store/**`
5. **ID:** DEPLOY-001 — **Title:** Connect production frontend to the deployed API and configure CORS
   - **Owner:** human
   - **Status:** next
   - **Notes:** Netlify already serves `dist/kinetix`; only API URL/CORS work remains.
   - **Files touched (planned):** Netlify config, `src/environments/environment.ts`
6. **ID:** CI-001 — **Title:** Add the missing Angular `lint` target
   - **Owner:** agent
   - **Status:** next
   - **Notes:** `.eslintrc.json` and CI's `npm run lint` exist, but `angular.json` has no `lint` target, so CI fails before build. No dependencies are needed.
   - **Files touched (planned):** `angular.json`

## Blocked

- **ID:** PHASE4-000 — **Title:** Backend stack decision (Laravel vs Node.js)
  - **Owner:** human
  - **Status:** blocked
  - **Notes:** Needed before NGRX-001 HTTP effects, UI-002 server-side pagination, and DEPLOY-001.
  - **Files touched:** none
- **ID:** AUTH-001 — **Title:** Replace demo authentication with real tokens
  - **Owner:** human + agent
  - **Status:** blocked
  - **Notes:** `AuthService` currently accepts `admin` / `password` and stores a fake token; needs a real auth endpoint.
  - **Files touched (planned):** `src/app/core/services/auth.service.ts`, `src/app/core/guards/auth.guard.ts`

## Done

| ID | Title | Owner | Status | Date | Notes | Files touched |
| --- | --- | --- | --- | --- | --- | --- |
| REF-001 | Scaffold core/shared/feature tree with barrels | agent | done | 2026-12-16 | Created path-alias-ready folders and empty barrels | `src/app/**/index.ts` |
| REF-002 | Move Post model into posts feature | agent | done | 2026-12-16 | Added `PostError`, `PostDto`, `PostMockRecord` | `src/app/features/posts/models/**` |
| REF-003 | Move post pages and feature-only components | agent | done | 2026-12-16 | Routed pages renamed to `*.page.ts`; route links centralised | `features/posts/pages/**`, `features/posts/components/**` |
| REF-004 | Split posts NgRx slice into feature store | agent | done | 2026-12-16 | Added `state.ts`, `selectors.ts`; removed explicit `any` | `features/posts/store/**` |
| REF-005 | Move PostService and mock dataset into posts feature | agent | done | 2026-12-16 | 91 mock records now in TS; service is HTTP-ready | `features/posts/services/**`, `src/assets/posts.json` (deleted) |
| REF-006 | Move header into shared UI components | agent | done | 2026-12-16 | `AppComponent` imports via `@shared/components` | `src/app/shared/components/header/**` |
| REF-007 | Move singleton services and guard into core | agent | done | 2026-12-16 | `AuthService`, `ToastService`, `AuthGuard`, `CORE_CONFIG` | `src/app/core/**` |
| REF-008 | Add path aliases and barrel-based imports | agent | done | 2026-12-16 | `@core/*`, `@shared/*`, `@features/*`, `@env/*`; auth feature created | `tsconfig.json`, `src/app/features/auth/**` |
| REF-009 | Lazy-load features and register state at feature level | agent | done | 2026-12-16 | `app.routes.ts` contains no components; posts store is feature-scoped | `app.routes.ts`, `app.config.ts`, `posts.routes.ts`, `main.ts` |
| REF-010 | Create agent memory files | agent | done | 2026-12-16 | 8 `.ai/*.md` files with real project content | `.ai/**` |
| REF-011 | Extend README and add docs | agent | done | 2026-12-16 | Original README content preserved | `README.md`, `docs/**` |
| REF-012 | Restore production build | agent | done | 2026-12-16 | Raised component-style budget; moved global CSS to `src/styles/` | `angular.json`, `src/styles/styles.css` |
| REF-013 | Add unit tests for post utils | agent | done | 2026-12-16 | 3 Jasmine specs; `ng test` passes headless | `features/posts/utils/post.utils.spec.ts` |
| REF-014 | Fix legacy detail-route mismatch | agent | done | 2026-12-16 | View action now navigates to `/post/:id` consistently | `post-list.page.ts`, `post-detail.page.ts` |
| REF-015 | Final context and verification handoff | agent | done | 2026-12-16 | `npm run build` passes (2 non-fatal warnings); `npm test -- --watch=false --browsers=ChromeHeadless` passes 3/3; output still `dist/kinetix` | `.ai/*.md`, `README.md`, `docs/*.md` |
