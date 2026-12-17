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
