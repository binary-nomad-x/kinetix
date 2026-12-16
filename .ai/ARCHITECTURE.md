# Architecture

## Data flow

```text
Angular Frontend (pages/components)
        ↓  dispatch actions (planned) / call service (current)
    NgRx Store (posts slice: actions → reducer, effects)
        ↓
  Angular Services (PostService)
        ↓  HTTP Client (planned; environment.useApi = false today)
     /api/posts
        ↓
  Laravel / Node.js API (planned)
        ↓
     Database (planned)
```

Today the components call `PostService` directly, and the service returns mock data from `post.mock.ts`. The NgRx slice is registered but idle; migrating pages to dispatch `loadPosts` / `addPost` / `updatePost` / `deletePost` is the next state-related task.

## Layering

| Folder | Contains | Rule |
| --- | --- | --- |
| `src/app/core/` | `AuthService`, `ToastService`, `AuthGuard`, `CORE_CONFIG`, future interceptors | App-wide singletons only. Never import feature code. |
| `src/app/shared/` | `HeaderComponent`, `ToastType`, `formatDate`, `generateRandomNumber`, `toErrorMessage` | Stateless, feature-agnostic UI and utilities. Never import feature code. |
| `src/app/features/<name>/` | pages, components, store, models, services, utils, routes, constants | One self-contained feature per folder. State lives in its own `store/`. |

Cross-feature imports are only allowed through a feature's `index.ts` barrel. Use `@core/*`, `@shared/*`, `@features/*`, `@env/*` path aliases instead of long relative paths.

## Routing and lazy loading

`app.routes.ts` contains no components. It only lazy-loads `AUTH_ROUTES` and `POSTS_ROUTES` with `loadChildren`. Each feature owns its `*.routes.ts` and its route path constants in `*.constants.ts`.

The posts store is registered **feature-scoped** in `posts.routes.ts` via `provideState(postsFeatureKey, postsReducer)` and `provideEffects(PostsEffects)`. `app.config.ts` only provides the root `provideStore()` and devtools. This keeps mock data and feature state out of the initial bundle.

## State flow (target pattern)

1. A page dispatches an intent action, e.g. `PostsActions.loadPosts()`.
2. `PostsEffects` intercepts it and calls `PostService`.
3. The service returns an `Observable` (mock today, HTTP tomorrow).
4. The effect emits a success or failure action.
5. `postsReducer` updates `{ posts, error }`.
6. The page reads data via `selectAllPosts` / `selectPostsError` / `selectPostById`.

## Adding a new feature — checklist

1. Create `src/app/features/<feature>/` with `pages/`, `components/`, `models/`, `services/`, `store/`, `utils/`, `<feature>.routes.ts`, `<feature>.constants.ts`, `index.ts`.
2. Add `index.ts` barrels in each folder that exports public symbols (required for every feature, shared, and store folder).
3. Define the model in `models/` and keep DTO/mock shapes separate from the domain model.
4. Add a service in `services/`; keep HTTP paths in `<feature>.constants.ts`.
5. If the feature has state, add `state.ts`, `actions.ts`, `reducer.ts`, `effects.ts`, `selectors.ts` under `store/` and register them in the feature routes.
6. Put routed pages in `pages/<name>/<name>.page.ts`; feature-only child components in `components/`.
7. Own route paths in `<feature>.routes.ts`; import only constants into `app.routes.ts`.
8. Export the feature's public API from `index.ts`; other features must import through that barrel.
9. Update `.ai/STATE_MAP.md`, `.ai/API_CONTRACT.md`, `.ai/DECISIONS.md`, and `.ai/AGENT_TASKS.md`.
10. Run `npm run build` and `npm test -- --watch=false --browsers=ChromeHeadless`.
