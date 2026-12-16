# API Contract (planned)

> **Backend not implemented yet — services currently return mock data.**
> The mock dataset lives in `src/app/features/posts/services/post.mock.ts` (`POST_MOCK_DATA`, 91 records) and is marked `TODO: remove when API is ready`. `environment.useApi` is `false`; `environment.apiBaseUrl` is `'/api'`.

## Post model (`features/posts/models/post.model.ts`)

```ts
export interface Post {
  id: number | string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  is_published: boolean;
  created_at: Date;
  updated_at: Date;
}
```

Wire DTO (string timestamps, mapped by `fromPostDto`):

```ts
export interface PostDto {
  id: number | string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
```

`id` accepts both legacy UUID strings from the mock dataset and numeric ids generated for new posts. Extra mock fields (`category`, `tags`, `author`, `featured_image`, counters, `published_at`, `is_featured`) are deliberately not part of the domain model yet.

## Endpoints to implement

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| `GET` | `/api/posts` | query params below | `200` — `{ data: PostDto[], meta: PaginationMeta }` |
| `GET` | `/api/posts/{id}` | path id | `200` — `{ data: PostDto }` |
| `POST` | `/api/posts` | `CreatePostRequest` | `201` — `{ data: PostDto }` |
| `PUT` | `/api/posts/{id}` | `UpdatePostRequest` | `200` — `{ data: PostDto }` |
| `DELETE` | `/api/posts/{id}` | path id | `204` — empty body |

`CreatePostRequest` / `UpdatePostRequest` carry `title`, `slug`, `excerpt`, `description`, `is_published`. `created_at` / `updated_at` are server-managed.

## Error response

```ts
interface ApiErrorResponse {
  error: {
    code: string;       // e.g. 'POST_NOT_FOUND', 'VALIDATION_FAILED'
    message: string;    // human-readable, surfaced via ToastService
    details?: Record<string, string[]>; // field → messages
  };
}
```

Non-2xx responses should use this shape. Effects normalise thrown errors with `toPostError` before storing them in the NgRx slice.

## Pagination, filtering, sorting

Query parameters on `GET /api/posts`:

| Param | Example | Meaning |
| --- | --- | --- |
| `page` | `2` | 1-based page number (default `1`) |
| `per_page` | `20` | Items per page (default `20`, max `100`) |
| `sort` | `created_at` | Sort field |
| `order` | `desc` | `asc` or `desc` |
| `q` | `angular` | Case-insensitive text search across title/slug/excerpt |
| `is_published` | `true` | Filter by publish state |
| `slug` | `mastering-angular-beginners-guide` | Exact slug lookup |

`PaginationMeta = { current_page, per_page, total, last_page }`.

## Migration plan

1. Pick Laravel or Node.js and implement the endpoints above.
2. Set `environment.useApi = true` (or replace it with a build-time file replacement).
3. Replace `addPost` / `updatePost` / `deletePost` mock branches with `POSTS_API_PATHS.item(id)` calls.
4. Delete `post.mock.ts` and update `.ai/AGENT_TASKS.md` / `.ai/DECISIONS.md`.
