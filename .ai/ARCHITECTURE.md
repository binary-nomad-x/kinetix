# Architecture

## Areas

Kinetix has two separated areas sharing one set of domain features:

| Area | Folder | Layout | Access |
| --- | --- | --- | --- |
| Client (public blog) | `src/app/features/blog/` | `BlogLayoutComponent` (header, footer, search, theme toggle) | Public, read-only, published posts only |
| Admin (management) | `src/app/features/admin/` | `AdminLayoutComponent` (sidebar, topbar, breadcrumbs, user menu) | `AuthGuard` + `RoleGuard` on `/admin/*` |

Domain features (`posts`, `categories`, `tags`, `comments`, `users`, `media`, `settings`, `auth`, `ui`) own their models, repository, store slice, and constants. Both areas consume those domain features through their public `index.ts` barrels — never by deep relative import.

## Layering

| Folder | Contains | Rule |
| --- | --- | --- |
| `src/app/core/` | `AuthService`, `NotificationService`, `StorageService`, `ApiConfigService`, `AuthGuard`, `RoleGuard`, `CORE_CONFIG`, repository provider, interceptor | App-wide singletons only. Never import feature code. |
| `src/app/shared/` | Reusable standalone UI, models, utils | Stateless; feature-agnostic. Never import feature code. |
| `src/app/features/<name>/` | pages, components, layout, models, services/repositories, store, utils, routes, constants | One self-contained domain or area per folder. |

Clients may not import admin code and vice versa. Use `@core/*`, `@shared/*`, `@features/*`, `@env/*` aliases.

## Repository pattern (mock → HTTP)

```text
Component → NgRx Effect → *Repository (abstract)
                              ├── *MockRepository  (JSON seed + in-memory CRUD)
                              └── *HttpRepository  (REST stub, TODO endpoints)
                                     ↑ selected by core/providers/repositories.provider.ts
                                       from ApiConfigService.useMockApi
```

- Every repository method returns `Observable<T>`.
- Effects call repositories, never `HttpClient` directly.
- `core/providers/repositories.provider.ts` is the **single** file to change when switching to a real API.
- Mock JSON lives in `src/assets/mock/*.json` and mirrors the planned DTO shapes.

## Data flow

```text
Page (dispatch) → Store action → Effect → Repository → (mock JSON | /api/...)
                      ↓
                 Reducer (entity adapter) → Selector → Page (async pipe)
```

Client pages filter published posts via repository/selector methods; admin pages see all posts.

## Routing tree

```text
app.routes.ts (lazy only)
├── ""            → BLOG_ROUTES (BlogLayoutComponent parent)
│   ├── ""            → BlogHomePage
│   ├── "blog"        → BlogPostListPage
│   ├── "blog/:slug"  → BlogPostDetailPage
│   ├── "blog/category/:slug", "blog/tag/:slug", "blog/author/:slug", "blog/search"
│   ├── "about", "contact", "privacy", "terms"
│   └── "**"          → NotFoundPage
├── "admin/login" → AUTH_ROUTES (LoginPage, unguarded)
└── "admin"       → ADMIN_ROUTES (AdminLayoutComponent parent, guarded)
    ├── ""            → DashboardPage
    ├── "posts", "posts/new", "posts/:id/edit"
    ├── "categories", "tags", "comments", "media"
    ├── "users", "settings", "profile", "activity"
    └── "**"          → redirect to admin dashboard
```

`app.routes.ts` contains no components. Each area owns its `*.routes.ts` and path constants in `*.constants.ts`. Domain slices are registered feature-scoped in their own route files with `provideState` + `provideEffects`; `app.config.ts` provides only the root `provideStore()` plus devtools.

## Adding a feature — checklist

1. Create `src/app/features/<name>/` with `pages/`, `components/`, `models/`, `services/`, `store/`, `utils/`, `<name>.routes.ts`, `<name>.constants.ts`, `index.ts`.
2. Add `index.ts` barrels to every folder; cross-feature imports go through barrels only.
3. Define strict models in `models/`; keep DTOs and domain models separate.
4. For data domains, add `*.repository.ts`, `*.mock.repository.ts`, `*.http.repository.ts`; bind them in `core/providers/repositories.provider.ts`.
5. For state, add `state.ts`, `actions.ts`, `reducer.ts`, `effects.ts`, `selectors.ts` under `store/`; use `createEntityAdapter` for collections; register in the owning route file.
6. Put routed pages in `pages/<name>/<name>.page.ts`; child components in `components/`.
7. Update `.ai/STATE_MAP.md`, `.ai/API_CONTRACT.md`, `.ai/DECISIONS.md`, `.ai/AGENT_TASKS.md`.
8. Run `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless`.
