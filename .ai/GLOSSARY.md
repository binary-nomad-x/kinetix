# Glossary

| Term | Definition |
| --- | --- |
| **Post** | The blog article entity: `id`, `title`, `slug`, `excerpt`, `description`, `is_published`, `created_at`, `updated_at`. |
| **Slug** | URL-safe identifier derived from the title (`mastering-angular-beginners-guide`); validated as `[a-z0-9-]+` in edit forms. |
| **Excerpt** | Short summary of a post shown in lists; a required form field. |
| **Description** | Full body text of a post; a required form field. |
| **is_published** | Boolean publish flag; `true` renders a "Published" badge, `false` renders "Draft". |
| **Draft** | A post with `is_published: false`. |
| **Publish** | Setting `is_published: true`; the planned API will manage a separate `published_at` timestamp. |
| **Feature** | A self-contained vertical slice under `src/app/features/<name>/` owning its pages, state, services, and routes. |
| **Core** | App-wide singleton services, guards, interceptors, and configuration in `src/app/core/`. |
| **Shared** | Stateless, feature-agnostic UI and utilities in `src/app/shared/`. |
| **Barrel** | An `index.ts` file that re-exports a folder's public API; the only supported cross-feature import surface. |
| **NgRx slice** | One independent state region with its own actions, reducer, effects, and selectors (`posts`). |
| **Action** | A typed event describing an intent or outcome, e.g. `loadPostsSuccess`. |
| **Reducer** | Pure function that applies success/failure actions to the slice state. |
| **Effect** | Side-effect handler that calls a service and emits a success or failure action. |
| **Selector** | Memoised function that reads derived state; always prefixed with `select`. |
| **Facade (planned)** | A service-like API over store dispatch/selectors that pages will use instead of touching NgRx directly. |
| **Mock data** | `POST_MOCK_DATA` in `features/posts/services/post.mock.ts`; legacy seed data used until the API exists. |
| **DTO** | Wire-shaped object with string timestamps; converted to `Post` by `fromPostDto`. |
| **Path alias** | TS import shortcut such as `@features/posts/models` configured in `tsconfig.json`. |
| **Lazy route** | A route loaded with `loadChildren`; keeps feature code out of the initial bundle. |
| **Demo auth** | Fake login (`admin` / `password`) that stores `fake-jwt-token` under `CORE_CONFIG.authStorageKey`. |
