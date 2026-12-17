# PROJECT_CONTEXT

> Last updated: 2026-12-17 — fixed mock admin login (AuthService lazy AuthRepository to break auth DI cycle), normalized mock images with shared fallback, unified global form-field/autofill styling, and completed a THN fidelity pass. Design tokens: `.ai/DESIGN_REFERENCE.md`.

## Project
- **Name:** Kinetix
- **Type:** Angular 17 frontend-only blog platform / blog management system
- **Stack:** Angular 17.3 standalone components, TypeScript 5.4 (strict), Angular Material 17, NgRx 17 (store/effects/entity), RxJS 7.8, Chart.js 4 + ng2-charts 6
- **Backend:** None in this repo. The app runs against seeded mock JSON by default (`environment.useMockApi: true`). HTTP repositories and endpoint constants exist for a future REST backend.

## Purpose
- Public blog: browse/search/filter posts, read post details, view author/category/tag/archive pages, submit comments.
- Admin area (`/admin/*`, guarded): dashboard analytics, post CRUD, category/tag/media management, comment moderation, users, settings, profile, activity log.

## Current runtime mode
- Default: mock API via Angular HTTP interceptor (`mock-api.interceptor.ts`) serving local JSON from `assets/mock/`.
- Real API mode: set `environment.useMockApi` to `false`; HTTP repositories use `environment.apiUrl`.
- No fake backend is claimed. Mock mode is a local development/demo data layer.

## Key routes
- Public: `/`, `/blog`, `/blog/search`, `/blog/post/:slug`, `/blog/category/:slug`, `/blog/tag/:slug`, `/blog/author/:slug`, `/blog/archive/:yyyyMm`, `/blog/about`, `/blog/contact`, `/blog/privacy`, `/blog/terms`
- Auth: `/admin/login`
- Admin (guarded): `/admin/dashboard`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/edit/:id`, `/admin/categories`, `/admin/tags`, `/admin/media`, `/admin/comments`, `/admin/users`, `/admin/settings`, `/admin/profile`, `/admin/activity`

## Demo credentials (mock mode)
- `admin@kinetix.test` / `admin123`
- `editor@kinetix.test` / `editor123`
- `author@kinetix.test` / `author123`

## Data model (frontend)
- Post, Category, Tag, User, Comment, Media, SiteSettings, ActivityEntry.
- Post content is stored as rich text/HTML in mock data and rendered through a safe sanitization pipeline.

## Known limitations
- No real backend, no real file upload/storage, no real JWT refresh/session server.
- Activity log is read-only seeded data.
- Some admin pages are functional but not deeply feature-complete (e.g. profile is read-only, no role-permission server enforcement).
- Lint target/config exists but lint may report pre-existing or environment-specific issues.
- Bundle budgets are exceeded (pre-existing/project size).
