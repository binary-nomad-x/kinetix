# DECISIONS

## 2026-12-17 - Frontend upgrade pass

### Charts
- **Chosen:** Chart.js 4 + ng2-charts 6.
- **Why:** Angular 17 compatible, lightweight, straightforward for bar/line/doughnut charts in the admin dashboard.
- **Usage:** `provideCharts(withDefaultRegisterables())` at dashboard component level; `BaseChartDirective` in template.

### Notifications
- **Chosen:** Existing/custom toast stack (`ToastService` + `ToastComponent`) with `NotificationService` facade; Angular Material dialog for confirmations.
- **Why:** Keeps a single notification UX, supports dedupe/stacking/styling, and avoids adding a conflicting snackbar system.

### Forms
- **Chosen:** Typed Reactive Forms everywhere mutable admin/public forms were upgraded.
- **Why:** Consistent validation, testability, and state handling.

### Rich text / security
- **Chosen:** Local allowlist sanitizer (`sanitize-html.util.ts`) + Markdown renderer (`rich-text.util.ts`) + `SafeHtmlPipe` returning sanitized strings for `[innerHTML]`.
- **Why:** Prevents script/event-handler/javascript URL injection while preserving safe formatting. Angular's built-in sanitization remains active.

### API readiness
- **Chosen:** Keep repository contracts and add HTTP implementations/constants; keep mock mode as default.
- **Why:** UI can switch data source by config without component rewrites. No real backend is assumed.

### Data querying
- **Chosen:** Shared `applyQuery/paginateItems/queryCollection` helpers and API-shaped query params.
- **Why:** Mock and future real API can share filtering/sorting/pagination semantics.

### Known tradeoffs
- Mock interceptor simulates only the needed subset of REST behavior.
- Auth is demo/local-storage based in mock mode; token refresh is not a real backend flow.
- Activity log remains read-only.
- Some pre-existing bundle-size warnings remain.

## 2026-12-17 - Public blog THN-style visual migration

### Scope
- **Chosen:** Change only presentation for `@features/blog` and blog-used shared UI, plus `tailwind.config.js` / global style tokens.
- **Why:** The migration is visual-only; routes, data, state, repositories, services, admin UI and behavior must remain untouched.

### Tokens
- **Chosen:** Extract THN's live CSS palette, Roboto type scale, 1152px container, 24px rhythm and 1px `#DCE2F1` separators, then encode Kinetix adaptations as `--kx-blog-*` CSS variables and Tailwind `blog` colors.
- **Why:** A single token source keeps the flat news layout consistent and avoids changing existing `--kx-*` tokens consumed by admin screens.
- **Adaptation:** Navy `#0f172a` replaces THN purple for nav/footer/headlines to match the requested Kinetix aesthetic; THN blue `#4B5AEF` remains the link accent. Source comparison is recorded in `.ai/DESIGN_REFERENCE.md`.

