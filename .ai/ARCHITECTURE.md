# ARCHITECTURE

## High-level structure
- `src/app/core/` — app-wide config, interceptors, services, auth, repository base classes, providers, data/query utilities.
- `src/app/shared/` — reusable standalone UI components, pipes, utilities.
- `src/app/features/` — domain features (auth, posts, categories, tags, comments, users, media, settings, activity, blog, admin).
- `src/app/store/` — root NgRx registration (`root.reducer.ts`).
- `src/assets/mock/` — seeded JSON used by mock repositories/interceptor.

## Angular conventions
- Angular 17 standalone components/directives/pipes; no NgModules.
- Lazy-loaded route groups for blog and admin.
- Strict TypeScript; no `any`.
- Reactive Forms for mutable/admin forms; template-driven only avoided.
- Shared UI uses `@shared/components` and `@shared/pipes` barrel exports.

## State management
- NgRx Store + Effects + Entity for shared/admin domain slices: auth, posts, categories, tags, users, comments, settings.
- Components dispatch actions and select state; local UI state is kept for view-only concerns (dialogs, form draft, selection).
- Public blog uses dedicated read services (`BlogDataService`, `BlogPageService`) over repositories for composed read models.

## Data access layer
- Repository contracts per domain (`*.repository.ts`) with mock and HTTP implementations.
- `REPOSITORY_PROVIDERS` in `core/providers/repositories.provider.ts` selects implementation by `ApiConfigService.useMockApi`.
- `HttpCollectionRepository` / `MockCollectionRepository` provide shared list/get/create/update/delete helpers.
- HTTP repositories target endpoint constants from `core/api/api.constants.ts`.
- Query shape is normalized through `core/data/query.util.ts` (`applyQuery`, `paginateItems`, `queryCollection`) for API-style params (`page`, `per_page`, `q/search`, `sort`, `order`, `status/category/tag filters`).

## API/config layer
- `environment*.ts` owns `apiUrl`, `useMockApi`, mock asset path, mock delay.
- `ApiConfigService` exposes config.
- Interceptors:
  - `mock-api.interceptor.ts`: local mock REST behavior (only active in mock mode). Handles collection CRUD, selected action routes, query filtering/sorting/pagination, and secondary lookups.
  - `base-url.interceptor.ts`: prefixes relative non-asset requests with `apiUrl`.
  - `auth.interceptor.ts`: attaches bearer token when present.
  - `error.interceptor.ts`: normalizes HTTP errors and handles 401 logout/redirect.

## Security / content rendering
- Rich post content is sanitized by `shared/utils/sanitize-html.util.ts` (allowlisted tags/attrs/URL protocols; strips scripts/event handlers/javascript URLs).
- Markdown-ish content can be rendered via `shared/utils/rich-text.util.ts`; article HTML is prepared with TOC ids by `prepareArticleHtml`.
- `SafeHtmlPipe` returns a sanitized HTML string; templates bind with `[innerHTML]` so Angular's sanitizer remains in effect. `bypassSecurityTrustHtml` is not used.

## UI architecture
- Admin layout: sidebar + top bar + routed content.
- Blog layout: public header/nav/footer.
- Shared components: page header, search input, pagination, status badge, stat card, empty state, loading spinner, confirm dialog, toast component.
- Notifications: `ToastService`/`ToastComponent` for UI, `NotificationService` facade for app code.

## Charts
- Dashboard uses Chart.js via `ng2-charts` (`BaseChartDirective` + `provideCharts(withDefaultRegisterables())`).
- Charts are responsive and include empty-state fallbacks.

## Testing
- Unit tests use Karma/Jasmine (`ng test`).
- Existing/added tests cover post mock repository and sanitization/rich-text utilities.
