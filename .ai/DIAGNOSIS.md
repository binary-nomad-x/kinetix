# Diagnosis — 2026-12-16 audit (blank-screen + empty-folder report)

An external report claimed `npm run dev` renders nothing and many folders are empty. A full audit was performed **before** changing code. Findings below; each item lists evidence, root cause, and the fix applied.

## 1. Bootstrap chain — HEALTHY (no blank-screen cause found)

| Check | Result |
| --- | --- |
| `src/main.ts` | ✅ `bootstrapApplication(AppComponent, appConfig)` with `.catch(console.error)` |
| `src/app/app.component.ts` | ✅ standalone, template is `<router-outlet />` |
| `src/app/app.config.ts` | ✅ `provideRouter(routes, withComponentInputBinding())`, `provideAnimations()`, `provideHttpClient`, `provideStore` (9 reducers), `provideEffects` (8 classes), devtools, `REPOSITORY_PROVIDERS` |
| `src/index.html` | ✅ `<app-root></app-root>`, `<base href="/">`, Material Icons + Roboto fonts |
| Angular Material theme | ✅ prebuilt `indigo-pink.css` wired in `angular.json` styles (both build and test targets) |
| `zone.js` | ✅ listed in `angular.json` `polyfills` (Angular 17 application builder) |
| `tsconfig.json` | ✅ `strict: true`, all four `@core/@shared/@features/@env` aliases present |
| `angular.json` | ✅ `browser: src/main.ts`, `index: src/index.html`, `assets` include `src/assets`, `outputPath: dist/kinetix` |
| Route tree | ✅ root `''` → lazy `BLOG_ROUTES`, `'admin'` → lazy `ADMIN_ROUTES`, root-level `**` → `NotFoundPage` |
| Live smoke test | ✅ `ng serve --port 4200`: `/` 200, `/blog` 200, `/admin` 200, `assets/mock/posts.json` 200 |

**Conclusion:** the repository was *not* unrecoverable; production + dev builds and Karma tests were already green before this audit. The realistic explanations for the earlier report are (a) running `npm run dev` on the old script which bound port **4500** while the reporter opened **4200** (another app or a dead tab), and (b) legacy empty directories giving the impression of a half-built app.

## 2. Real defects found and fixed

| # | Defect | Root cause | Fix |
| --- | --- | --- | --- |
| 1 | 11 empty legacy directories under `src/app/` (`auth/`, `utils/`, `components/*` from the pre-refactor phase) | old feature files were deleted without pruning their folders | deleted all of them; `src` now has zero empty directories |
| 2 | Zero-byte files: `features/auth/pages/index.ts`, `shared/components/header/header.component.css`, `src/assets/.gitkeep` | leftovers from removed features | deleted; the now-unused `HeaderComponent` folder was removed and dropped from the shared barrel |
| 3 | `npm run dev` served port **4500** without `--open` | script drifted from the convention | scripts replaced with the standard set (`dev` = `ng serve --open --port 4200`) |
| 4 | No `start`, `test:ci`, `build:dev`, or `clean` scripts | same drift | added; `clean` uses PowerShell because the repo is developed on Windows |
| 5 | `AuthGuard` redirected to `/admin/login` without `returnUrl` | guard predated the deep-link requirement | guard now appends `?returnUrl=…` and `AdminLoginPage` navigates back to it after `loginSuccess` |
| 6 | No `/terms` static page | page was missing from the route table | added to `StaticPage` copy map + `blog.routes.ts` + footer link |
| 7 | `shared/pipes` and `shared/utils` were comment-only barrels | planned but never implemented | implemented `ReadingTimePipe`, `ExcerptPipe`, `slug.util.ts`, `date.util.ts`; removed the empty `shared/directives` folder |
| 8 | No related posts or meta strip on the post detail page | spec'd components not yet built | added `PostMetaComponent` and `RelatedPostsComponent` (same-category, top 3) wired into the detail page |
| 9 | No admin activity-log page despite seeded `activity-log.json` | queued as FULL-007, never delivered | new `features/activity` domain (model + mock repository) and `AdminActivityPage` at `/admin/activity` with sidebar entry |
| 10 | No bulk actions on the admin post list | spec'd but not delivered | select-all / per-row checkboxes + confirmed bulk delete through `PostsActions.deletePosts` |
| 11 | No dark-mode toggle on the public blog | ui slice had `theme` but nothing consumed it | toolbar toggle dispatching `UiActions.toggleTheme`, `.dark` shell class in `BlogLayoutComponent` |
| 12 | `admin-layout` inlined sidebar/topbar markup | monolithic layout | extracted `AdminSidebarComponent` + `AdminTopbarComponent` under `features/admin/components/` |
| 13 | `ActivityRepository` had no provider | new repository | registered in `REPOSITORY_PROVIDERS` (mock-only; HTTP impl arrives with the API phase) |

## 3. Known deviations from the requested target shape (documented, intentional)

- **No `mock-api.interceptor`.** ADR-010/ADR-011 chose *repositories that read `assets/mock/*.json` directly* over an interceptor that fakes `/api` responses. The mock→HTTP switch lives in `core/providers/repositories.provider.ts`. Behaviour is equivalent; the interceptor can be added in the API phase without touching feature code.
- **Store slices live inside each feature** (`features/posts/store`, …) rather than `core/store/app.reducers.ts`; registration happens once in `app.config.ts` (see ADR-017). All nine slices exist with actions/reducer/effects/selectors/state.
- **Blog layout** is one component with a toolbar/nav/footer rather than separate header/footer components; `app.component` is a bare router outlet (ADR-012).
- Client pages for category/tag/author archives are implemented as one parameterised `FacetListPage` instead of three near-identical files.

## 4. Post-fix verification

- `npm run build` (production) → exit 0, `dist/kinetix`.
- `npm run build:dev` → exit 0.
- `npm run test:ci` → 2/2 specs pass (Karma/ChromeHeadless).
- `ng serve` smoke test: all checked routes return 200 and mock JSON resolves.
- `find src -type d -empty` / `-type f -empty` equivalent → **none**.
