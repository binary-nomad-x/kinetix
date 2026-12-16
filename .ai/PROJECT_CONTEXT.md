# Kinetix — Project Context

**Last updated:** 2026-12-16 (blank screen fixed)
**Updated by:** OpenCode AI agent (full blog system build + repair audit)

> **Blank screen fixed — root cause:** concrete mock/HTTP repository classes were never registered as providers, so the `useFactory` deps in `REPOSITORY_PROVIDERS` threw `NullInjectorError` at bootstrap. See [BLANK_SCREEN_DIAGNOSIS.md](./BLANK_SCREEN_DIAGNOSIS.md).

## Summary

Kinetix is an Angular 17 blog management system: a read-only, SEO-friendly public **Client (Blog)** and a full-CRUD **Admin (Blog Management)**. There is no real backend: all data comes from JSON files under `src/assets/mock/` through a repository abstraction that is HTTP-ready, so a Laravel/Node API can be dropped in by changing one DI provider.

## Current phase

**Phase 4 — Full Blog System: delivered** (client + admin + mock data layer + 9 NgRx slices). A blank-screen/empty-folder report was audited and resolved — see [DIAGNOSIS.md](./DIAGNOSIS.md) for root causes and fixes; `.ai/AGENT_TASKS.md` tracks the small follow-ups that remain.

## Current status

- Frontend-only. Mock data is seeded from `src/assets/mock/*.json` through `*MockRepository` implementations.
- `ApiConfigService.useMockApi` is `true`; `environment.apiUrl` points at `/api`.
- Repository abstraction (`*Repository` / `*MockRepository` / `*HttpRepository`) lives in each domain feature; a single provider in `core/providers/repositories.provider.ts` selects the implementation.
- Two layouts: `BlogLayoutComponent` (public) and `AdminLayoutComponent` (guarded), nested under lazy-loaded route trees.
- 9 NgRx slices: `posts`, `categories`, `tags`, `comments`, `users`, `media`, `settings`, `auth`, `ui` — registered eagerly in `app.config.ts` (see STATE_MAP.md).
- Client blog reads through `BlogDataService` (published-only joins); admin pages drive the NgRx slices.
- Mock auth: three seeded users, fake JWT in `localStorage` under `kinetix_token`, `AuthGuard` + `RoleGuard` on `/admin/*`. Login credentials: `admin@kinetix.test / admin123`, `editor@kinetix.test / editor123`, `author@kinetix.test / author123`.
- Only published posts are visible on the client.
- Production build output remains `dist/kinetix` (Netlify-compatible). `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless` pass (2026-12-16).

## Tech stack

- Angular 17.3.12 (standalone components, router, reactive forms, Angular Material/CDK 17.3.10)
- NgRx 17.2.0 (`store`, `effects`, `entity`, `store-devtools`)
- RxJS 7.8.2, TypeScript 5.4.5 (strict, no `any`)
- Tailwind CSS 3.4.17 + PostCSS
- Jasmine / Karma
- Git & GitHub, Netlify deployment

## Route tree (summary)

| Area | Path | Notes |
| --- | --- | --- |
| Client | `/` | Blog home (hero, featured, latest, newsletter) |
| Client | `/blog`, `/blog/post/:slug`, `/blog/category/:slug`, `/blog/tag/:slug`, `/blog/author/:slug`, `/blog/archive`, `/blog/archive/:month`, `/blog/search` | Public reads only |
| Client | `/about`, `/contact`, `/privacy`, `/newsletter` | Static pages |
| Client | `**` (root level, after admin) | Friendly 404 |
| Admin | `/admin/login` | Mock login (unguarded) |
| Admin | `/admin`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/edit/:id`, `/admin/categories`, `/admin/tags`, `/admin/comments`, `/admin/media`, `/admin/users`, `/admin/settings`, `/admin/profile` | Dashboard + CRUD — guarded by `AuthGuard`; users also gated by `RoleGuard` |

## Agent memory files

- [ARCHITECTURE.md](./ARCHITECTURE.md) — two layouts, repository pattern, routing tree, mock→HTTP switch
- [CONVENTIONS.md](./CONVENTIONS.md) — naming, imports, forms, repositories, commits
- [STATE_MAP.md](./STATE_MAP.md) — all 9 NgRx slices with actions/effects/selectors
- [API_CONTRACT.md](./API_CONTRACT.md) — Post + taxonomy models and every planned REST endpoint
- [AGENT_TASKS.md](./AGENT_TASKS.md) — primary handoff artifact: Now / Next / Blocked / Done
- [DECISIONS.md](./DECISIONS.md) — ADR log
- [GLOSSARY.md](./GLOSSARY.md) — domain vocabulary

## Agent handoff protocol

> **Before starting any task**, an agent MUST read, in order:
> 1. `.ai/DIAGNOSIS.md` (latest audit + deviations)
> 2. `.ai/PROJECT_CONTEXT.md`
> 3. `.ai/AGENT_TASKS.md`
> 4. `.ai/ARCHITECTURE.md`
> 5. `.ai/STATE_MAP.md` (if touching state)
> 6. `.ai/API_CONTRACT.md` (if touching services/HTTP)
> 7. `.ai/CONVENTIONS.md`
>
> **After finishing any task**, an agent MUST:
> 1. Update `.ai/AGENT_TASKS.md` (move item to Done, add next item).
> 2. Update `.ai/STATE_MAP.md` if the store changed.
> 3. Update `.ai/API_CONTRACT.md` if endpoints/models changed.
> 4. Add an entry to `.ai/DECISIONS.md` if an architectural choice was made.
> 5. Update the "Last updated" line in `.ai/PROJECT_CONTEXT.md`.
>
> **Mock → HTTP switch:** set `ApiConfigService.useMockApi = false`, configure `environment.apiUrl`, and replace the mock factories in `core/providers/repositories.provider.ts` with the HTTP implementations (or add the planned `mockApiInterceptor`). Repositories already return `Observable<T>`, so no feature code changes are needed.
>
> **Verify before finishing:** run `npm run build` and `npm run dev`, and complete the 25-point checklist from the master task prompt.

## Mock → HTTP switch

Change `ApiConfigService.useMockApi` to `false` and configure `environment.apiUrl`. Repositories already return `Observable<T>`, so no feature code changes are needed.
