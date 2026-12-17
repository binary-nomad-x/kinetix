# AGENT_TASKS

## Completed in this pass
- [x] Baseline audit of admin/public pages, state, repositories, interceptors, mock data.
- [x] Added shared query utility (`core/data/query.util.ts`) for API-shaped filtering/sorting/pagination.
- [x] Normalized API error/query types and improved mock interceptor URL/query handling.
- [x] Reworked shared UI primitives: toasts, confirm dialog, search input, pagination, status badge, stat card, image picker, tag input, rich text editor.
- [x] Added safe rich HTML/Markdown rendering pipeline (`sanitize-html.util.ts`, `rich-text.util.ts`, `safe-html.pipe.ts`).
- [x] Upgraded admin dashboard with Chart.js/ng2-charts visualizations and summary cards.
- [x] Upgraded posts list/editor flows (filters, table actions, confirmations, editor validation, toasts).
- [x] Upgraded categories/tags/media admin forms and tables.
- [x] Upgraded comments/users/settings/login/profile/activity admin screens for clearer states and safer UX.
- [x] Upgraded public blog home/search/facet/post detail/archive/layout/components for better discovery and safe content rendering.
- [x] Added newsletter repository/provider wiring for mock/API-ready subscription flow.
- [x] Added/fixed auth/API readiness details (no hardcoded login token in effect, mock auth endpoints explicit).

## Remaining / follow-up
- [ ] Connect to a real backend and verify endpoint/response parity.
- [ ] Implement real media upload/storage and auth refresh/session policy.
- [ ] Add end-to-end tests for key admin/public flows.
- [ ] Address bundle size budgets and optional lint rule cleanup.
- [ ] Expand role/permission enforcement when backend exists.

## Done
- [x] Fixed mock admin login: lazily resolved `AuthRepository` in `AuthService` to break circular DI (`AuthService -> AuthRepository/UserRepository -> HttpClient -> authInterceptor -> AuthService`) that made users load empty and rejected valid README credentials.
- [x] Fixed broken/mock images: normalized post/media thumbnails to seeded 16:9 picsum URLs, added `assets/images/image-placeholder.svg`, and added a shared `appImageFallback` directive for broken/missing images.
- [x] Unified form-field styling globally (Material outline + native focus/autofill): tokenized border/radius/focus/error states, consistent control height, visible labels/hints, and Chrome autofill override.
- [x] THN fidelity pass: corrected DESIGN_REFERENCE values, tightened post rows to ~250px thumbs + 2-line excerpts + icon date/author meta, renamed sidebar to "Popular stories", and switched pagination to Older/Newer labels.
- [x] Fixed NG0203: resolved `AuthService` inside the `APP_INITIALIZER` factory context instead of in its deferred callback; toast calls and `ToastService` remain unchanged.
- [x] THN migration Phase 1: extracted live THN palette/type/spacing into `.ai/DESIGN_REFERENCE.md`, added the ADR, and encoded `--kx-blog-*` CSS variables plus Tailwind `blog` theme tokens.
- [x] THN migration Phase 2: white logo bar + navy category nav, 1150px main/sidebar shell, dark footer, flat post rows, popular/newsletter/tags sidebar and Older/Newer pager styling (behavior unchanged).
- [x] THN migration Phase 3: restyled home, post detail (kicker/large title/share/media/typography/tags/related/comments), archives, search, facets, static and not-found pages on the same flat news layout.
- [x] THN migration Phase 4: responsive sidebar stacking and navbar collapse, dark-theme contrast, focus/hover states and empty/loading polish; `npm run build && npm run lint && npm run test:ci` all pass (39/39 tests).
