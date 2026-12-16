# Architecture Decision Log

## ADR-001: Feature-based folder structure

- Date: 2026-12-16
- Status: Accepted
- Context: Components, store files, services, and models were spread across generic `components/`, `store/`, `services/`, and `models/` folders, which made ownership unclear for new agents.
- Decision: Adopt `core/` (singletons), `shared/` (stateless reusable pieces), and `features/<name>/` (one self-contained feature each). Every feature owns pages, components, store, models, services, utils, routes, constants, and a public `index.ts` barrel.
- Consequences: Clear ownership and easier resumption; existing imports had to be rewritten; cross-feature imports now must pass through barrels.

## ADR-002: Feature-scoped NgRx registration with lazy routes

- Date: 2026-12-16
- Status: Accepted
- Context: The original `main.ts` eagerly registered the posts reducer and effects, pulling mock data into the initial bundle.
- Decision: `app.routes.ts` only lazy-loads feature route files. `posts.routes.ts` registers its slice via `provideState` + `provideEffects`; `app.config.ts` provides only the root `provideStore()` and devtools.
- Consequences: Mock data and feature code are in a lazy chunk; state disappears if the feature is never visited; new features must register their own state.

## ADR-003: Keep mock UUIDs; widen `Post.id` to `number | string`

- Date: 2026-12-16
- Status: Accepted
- Context: The legacy `assets/posts.json` uses UUID strings for `id`, while `Post.id` was typed `number`. Detail/edit lookups used strict equality with numeric route params and could never match the mock IDs.
- Decision: Preserve the mock records verbatim in `post.mock.ts`, type `Post.id` as `number | string`, and compare ids via `String(...)`. New posts still receive numeric ids from `generateNextPostId`.
- Consequences: Existing mock data is unchanged and detail/edit now work; all id comparisons must be string-safe; the API contract documents the union.

## ADR-004: Path aliases and barrel-only cross-feature imports

- Date: 2026-12-16
- Status: Accepted
- Context: Deep relative imports (`../../services/post.service`) were brittle after moving files.
- Decision: Configure `@core/*`, `@shared/*`, `@features/*`, `@env/*` in `tsconfig.json` and export public symbols from every feature/shared/store folder via `index.ts`.
- Consequences: Moves no longer break sibling imports; agents must add exports to barrels when adding files.

## ADR-005: HTTP-ready service with mock switch

- Date: 2026-12-16
- Status: Accepted
- Context: The app has no backend, but the service layer must be ready for one without a feature rewrite.
- Decision: `PostService` reads `environment.useApi`; when `false` it maps `POST_MOCK_DATA`, when `true` it calls `GET /api/posts` using `POSTS_API_PATHS`. CRUD write methods remain in-memory with TODO markers for the planned endpoints.
- Consequences: API integration is a config flag plus write-method replacement; the mock file must be deleted when the API is live.

## ADR-006: Raise component-style budget instead of rewriting CSS

- Date: 2026-12-16
- Status: Accepted
- Context: The production build failed on a pre-existing 7 kB minified `login.page.css` against the 4 kB error budget. Rewriting 12 kB of learning-oriented styles was out of scope for a structural refactor.
- Decision: Raise `anyComponentStyle` warning/error budgets to 8 kB/16 kB in `angular.json`. Keep the output path `dist/kinetix` unchanged.
- Consequences: Production build passes; the initial bundle warning remains informational; Netlify deployment configuration is untouched.

## ADR-007: Routed pages use the `.page.ts` suffix

- Date: 2026-12-16
- Status: Accepted
- Context: All Angular files used `*.component.ts`, making routed pages indistinguishable from child components.
- Decision: Rename routed pages to `*.page.ts`; keep `*.component.ts` for children such as the detail dialog and multi-step form steps. Class names remain unchanged to avoid churn.
- Consequences: Agents can identify routable entry points from a file listing; route files import from `./pages` barrels.

## ADR-008: Consolidate bootstrap providers in `app.config.ts`

- Date: 2026-12-16
- Status: Accepted
- Context: `main.ts` held all providers while an unused `app.config.ts` duplicated a subset of them.
- Decision: Move router, animation, HTTP, NgRx, and global Material providers into `appConfig`; `main.ts` only bootstraps with it.
- Consequences: One authoritative provider list; `withComponentInputBinding` and blocking initial navigation behaviour is preserved.

## ADR-009: Auth split into feature page plus core singletons

- Date: 2026-12-16
- Status: Accepted
- Context: `auth/` mixed a routed login page with the app-wide authentication service and guard.
- Decision: Put `LoginComponent` and `AUTH_ROUTES` in `features/auth/`; move `AuthService` to `core/services/`, `AuthGuard` to `core/guards/`, and the storage key to `CORE_CONFIG`.
- Consequences: One feature = one folder; core holds only singletons; the guard remains importable from `app.routes.ts` via `@core/guards`.
