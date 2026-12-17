# API_CONTRACT

This file documents the REST contract the frontend is prepared to consume. There is **no real backend in this repository**. Mock mode simulates a subset of this contract.

## Base URL / config
- Configured by `environment.apiUrl`.
- Mock mode: `environment.useMockApi = true` (default in dev).
- Real API mode: `environment.useMockApi = false`.

## Common conventions
- JSON request/response bodies.
- Auth: `Authorization: Bearer <token>` (added by auth interceptor when token exists).
- List endpoints may return either:
  - plain array `T[]`, or
  - paginated envelope `{ data: T[], meta: { current_page, per_page, total, last_page, ... } }`.
- Error shape should be normalizable to `{ status, message, errors? }`; frontend also tolerates Laravel-style validation errors.
- Query params used by frontend: `page`, `per_page`, `search`/`q`, `sort`, `order`, `status`, plus resource-specific filters.

## Endpoints (from `core/api/api.constants.ts`)

### Auth
- `POST /auth/login` `{ email, password }` -> `{ access_token, token_type?, expires_in?, user }`
- `POST /auth/register`
- `POST /auth/logout`
- `POST /auth/refresh` `{ refresh_token }`
- `GET /auth/me` -> `User`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Posts
- `GET /posts`
- `GET /posts/:id`
- `GET /posts/slug/:slug`
- `POST /posts`
- `PUT /posts/:id`
- `DELETE /posts/:id`
- `PATCH /posts/:id/publish`
- `PATCH /posts/:id/unpublish`
- `POST /posts/bulk-delete` `{ ids }`
- `POST /posts/bulk-publish` `{ ids }`

### Categories
- `GET/POST /categories`, `GET/PUT/DELETE /categories/:id`, `GET /categories/slug/:slug`, `POST /categories/bulk-delete`

### Tags
- `GET/POST /tags`, `GET/PUT/DELETE /tags/:id`, `GET /tags/slug/:slug`, `POST /tags/bulk-delete`

### Comments
- `GET/POST /comments`, `GET/PUT/DELETE /comments/:id`
- `PATCH /comments/:id/approve|reject|spam|status`
- `POST /comments/bulk-approve|bulk-delete`

### Users
- `GET/POST /users`, `GET/PUT/DELETE /users/:id`
- `GET /users/email/:email`, `GET /users/slug/:slug`
- `PATCH /users/:id/activate|suspend|role`

### Media
- `GET/POST /media`, `GET/PUT/DELETE /media/:id`
- `POST /media/upload` (multipart file; mock mode does not perform real upload)

### Settings
- `GET /settings`
- `PUT /settings`

### Newsletter
- `POST /newsletter/subscribe` `{ email }`

### Activity log (read-only)
- `GET /activity-log`

## Mock-mode notes
- Mock interceptor serves data from `src/assets/mock/*.json`.
- Supports common CRUD, filtering/sorting/pagination, and selected action routes used by the app.
- Auth mock validates credentials against seeded users/local stored registered users.
- No real email delivery, no real media storage, no real server-side authorization.
