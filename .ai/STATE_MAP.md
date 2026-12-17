# STATE_MAP

## NgRx-managed slices
Registered in `src/app/store/root.reducer.ts`:

| Slice | State | Main consumers |
|---|---|---|
| `auth` | current user, token presence flow, loading/error | login page, admin top bar, guards, profile |
| `posts` | entity posts, selected id, filters, pagination, loading/error | dashboard, posts list/editor, blog admin flows |
| `categories` | entity categories, filters, pagination, loading/error | dashboard, categories admin, post editor filters |
| `tags` | entity tags, filters, pagination, loading/error | tags admin, post editor |
| `users` | entity users, filters, pagination, loading/error | dashboard, users admin |
| `comments` | entity comments, filters, pagination, loading/error | dashboard, comments admin, public post detail |
| `settings` | site settings, loading/error | settings admin, blog layout |

## Local/UI state (not global)
- Form drafts/validation/submitting flags in admin editors and login.
- Dialog confirmation state (`ConfirmDialogComponent`).
- Toast queue (`ToastService`).
- Table selection sets (posts list, comments moderation).
- Blog page query params (search term, page, page size) in `BlogPageService`.
- Post detail local comment submit state.

## Data flow
1. Component dispatches load/create/update/delete action.
2. Effect calls repository contract.
3. Repository implementation resolves (mock or HTTP).
4. Effect emits success/failure action.
5. Reducer updates slice; selectors drive components.
6. Component shows toast/empty/error/loading state.

## Public blog read model
- `BlogDataService` composes published posts with categories/tags/users and computes archive/facets/related posts.
- `BlogPageService` holds public list filters (search/category/tag/author/archive/page/pageSize).

## Auth state notes
- `AuthService` stores token/current user in local storage for mock/demo session continuity.
- Login effect uses `AuthService.getToken()` after service login resolves; it does not hardcode a token.
- Mock refresh/me endpoints are explicit unsupported mock operations; real behavior belongs to HTTP backend.
