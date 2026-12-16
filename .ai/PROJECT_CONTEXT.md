# Kinetix — Project Context

**Last updated:** 2026-12-16
**Updated by:** OpenCode AI agent (structural refactor)

## Summary

Kinetix is an Angular 17 blog management system built as a learning and practice project. It focuses on a modern frontend for managing blog posts with CRUD screens, Angular Material UI, standalone components, reactive forms, RxJS, NgRx state management, and component communication. The application is frontend-only: it runs on local mock data and has no backend API yet. A Laravel or Node.js API is planned for a later phase.

## Current phase

**Phase 3 — NgRx State Management.** The Phase 3 store slice exists; the structural refactor to a modular, agent-friendly repository is complete. Phase 4 (real REST API) has not started.

## Current status

- Frontend-only, no backend and no database.
- `PostService` serves 91 mock records from `src/app/features/posts/services/post.mock.ts`.
- `environment.useApi` is `false`; flipping it switches reads to `GET /api/posts` once the API exists.
- Pages currently call `PostService` directly. NgRx actions/effects are wired and ready but are **not yet dispatched by components**.
- Authentication is a demo guard (`admin` / `password`, fake token in `localStorage`).
- Production build output: `dist/kinetix` (unchanged, Netlify-compatible). `npm run build` and `npm test -- --watch=false` pass.

## Tech stack

- Angular 17.3.12 (standalone components, Angular Router, Reactive Forms)
- Angular Material / CDK 17.3.10
- NgRx 17.2.0 (`store`, `effects`, `entity`, `store-devtools`)
- RxJS 7.8.2, TypeScript 5.4.5 (strict)
- Tailwind CSS 3.4.17 + PostCSS
- Jasmine / Karma for unit tests
- Git & GitHub, Netlify deployment

## Routes at a glance

| Path | Feature | Page |
| --- | --- | --- |
| `/login` | auth | `LoginComponent` |
| `/` | posts | `PostListComponent` |
| `/post/:id` | posts | `PostDetailComponent` |
| `/create` | posts | `PostCreateComponent` |
| `/edit/:id` | posts | `PostEditComponent` |
| `/multi-step-create` | posts | `MultiStepPostFormComponent` |

## Agent memory files

- [ARCHITECTURE.md](./ARCHITECTURE.md) — layering, data flow, how to add a feature
- [CONVENTIONS.md](./CONVENTIONS.md) — naming, imports, forms, commits, Do/Don't
- [STATE_MAP.md](./STATE_MAP.md) — NgRx state, actions, effects, selectors
- [API_CONTRACT.md](./API_CONTRACT.md) — Post model and planned REST endpoints
- [AGENT_TASKS.md](./AGENT_TASKS.md) — primary handoff artifact: Now / Next / Blocked / Done
- [DECISIONS.md](./DECISIONS.md) — ADR log
- [GLOSSARY.md](./GLOSSARY.md) — domain vocabulary

## Agent handoff protocol

> **Before starting any task**, an agent MUST read, in order:
> 1. `.ai/PROJECT_CONTEXT.md`
> 2. `.ai/AGENT_TASKS.md`
> 3. `.ai/ARCHITECTURE.md`
> 4. `.ai/STATE_MAP.md` (if touching state)
> 5. `.ai/API_CONTRACT.md` (if touching services/HTTP)
> 6. `.ai/CONVENTIONS.md`
>
> **After finishing any task**, an agent MUST:
> 1. Update `.ai/AGENT_TASKS.md` (move item to Done, add next item).
> 2. Update `.ai/STATE_MAP.md` if store changed.
> 3. Update `.ai/API_CONTRACT.md` if endpoints/models changed.
> 4. Add an entry to `.ai/DECISIONS.md` if an architectural choice was made.
> 5. Update the "Last updated" line in `.ai/PROJECT_CONTEXT.md`.
