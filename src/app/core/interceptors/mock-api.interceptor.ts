import {
  HttpClient,
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '@env/environment';
import { API } from '@core/api';
import { CORE_CONFIG } from '@core/core.config';
import { Observable, of, timer, throwError } from 'rxjs';
import { concatMap, map, shareReplay, tap } from 'rxjs/operators';

/**
 * In-memory simulation of the REST API described in `.ai/API_CONTRACT.md`.
 * Collections load once from `src/assets/mock/*.json` and mutate in memory for
 * the session. Registered only when `environment.useMockApi === true`.
 */

type Row = Record<string, unknown>;

/** Session-scoped database, one array per resource file. */
const db = new Map<string, Row[]>();

/** Required fields per resource for simulated 422 validation errors. */
const REQUIRED: Record<string, string[]> = {
  posts: ['title', 'slug', 'category_id'],
  categories: ['name', 'slug'],
  tags: ['name', 'slug'],
  comments: ['post_id', 'author_name', 'content'],
  users: ['name', 'email'],
  media: ['filename'],
};

/** Lazily loads and caches one mock collection; asset URLs are never intercepted. */
function collection(http: HttpClient, resource: string): Observable<Row[]> {
  const cached = db.get(resource);
  if (cached) return of(cached);
  return http.get<Row[]>(`${environment.mockAssetPath}/${resource}.json`).pipe(
    tap((rows) => db.set(resource, [...rows])),
    shareReplay({ bufferSize: 1, refCount: false }),
  );
}

/** Response emitter honouring the simulated latency. */
function respond(body: unknown, status = 200): Observable<HttpEvent<unknown>> {
  return timer(environment.mockDelayMs).pipe(map(() => new HttpResponse({ status, body })));
}

/** Error emitter honouring the simulated latency. */
function failNow(status: number, message: string, errors?: Record<string, string[]>): Observable<never> {
  return timer(environment.mockDelayMs).pipe(
    concatMap(() => throwError(() => new HttpErrorResponse({ status, error: { message, errors } }))),
  );
}

/** Laravel-style paginated envelope with filtering, sorting and search. */
function paginate(rows: Row[], params: URLSearchParams): HttpResponse<unknown> {
  let result = [...rows];
  const search = params.get('search')?.toLowerCase();
  if (search) {
    result = result.filter((row) =>
      Object.values(row)
        .map((value) => (typeof value === 'string' ? value : ''))
        .join(' ')
        .toLowerCase()
        .includes(search),
    );
  }
  for (const filter of ['status', 'category_id', 'tag_id', 'author_id', 'post_id']) {
    const value = params.get(filter);
    if (value) {
      result = result.filter((row) => String(row[filter] ?? '') === value);
    }
  }
  const sort = params.get('sort');
  if (sort) {
    const order = params.get('order') === 'asc' ? 1 : -1;
    result.sort((a, b) => String(a[sort] ?? '').localeCompare(String(b[sort] ?? '')) * order);
  }
  const perPage = Number(params.get('per_page') ?? 9);
  const page = Math.max(1, Number(params.get('page') ?? 1));
  const total = result.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const start = (page - 1) * perPage;
  return new HttpResponse({
    status: 200,
    body: {
      data: result.slice(start, start + perPage),
      meta: {
        current_page: page,
        per_page: perPage,
        total,
        last_page: lastPage,
        from: total === 0 ? 0 : start + 1,
        to: Math.min(start + perPage, total),
      },
    },
  });
}

/** Builds the deterministic fake JWT used in mock mode. */
function fakeJwt(user: Row): string {
  const encode = (value: object): string => btoa(JSON.stringify(value)).replace(/=+$/, '');
  const header = { alg: 'none', typ: 'JWT' };
  const payload = {
    sub: user['id'],
    email: user['email'],
    role: user['role'],
    exp: Math.floor(Date.now() / 1000) + 60 * 60,
  };
  return `${encode(header)}.${encode(payload)}.mock-signature`;
}

function validationErrors(resource: string, body: Row | null): Record<string, string[]> | null {
  const fields = REQUIRED[resource];
  if (!fields) return null;
  const errors: Record<string, string[]> = {};
  for (const field of fields) {
    const value = body?.[field];
    if (value === undefined || value === null || value === '') {
      errors[field] = [`The ${field.replace(/_/g, ' ')} field is required.`];
    }
  }
  return Object.keys(errors).length ? errors : null;
}

export const mockApiInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next) => {
  if (!req.url.startsWith('/api/')) {
    return next(req);
  }
  const http = inject(HttpClient);
  const method = req.method.toUpperCase();
  const rawPath = req.url.slice('/api'.length);
  const path = rawPath.split('?')[0];
  const params = new URLSearchParams(req.url.split('?')[1] ?? '');
  const body = (req.body ?? null) as Row | null;

  /** Runs `handler` once the named collection is loaded. */
  const withCollection = (
    resource: string,
    handler: (rows: Row[]) => Observable<HttpEvent<unknown>>,
  ): Observable<HttpEvent<unknown>> =>
    collection(http, resource).pipe(concatMap((rows) => timer(environment.mockDelayMs).pipe(concatMap(() => handler(rows)))));

  // --- Auth ------------------------------------------------------------------
  if (path === API.auth.login && method === 'POST') {
    return withCollection('users', (users) => {
      const email = String(body?.['email'] ?? '').toLowerCase();
      const password = String(body?.['password'] ?? '');
      const user = users.find((row) => String(row['email']).toLowerCase() === email);
      const expected = user ? CORE_CONFIG.mockCredentials[String(user['id'])] : undefined;
      if (!user || expected !== password) {
        return failNow(401, 'Invalid credentials');
      }
      return respond({
        access_token: fakeJwt(user),
        token_type: 'Bearer',
        expires_in: 3600,
        user,
      });
    });
  }

  if (path === API.auth.me && method === 'GET') {
    const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
    let sub: string | undefined;
    try {
      sub = (JSON.parse(atob(token.split('.')[1] ?? '')) as { sub?: string }).sub;
    } catch {
      sub = undefined;
    }
    if (!sub) return failNow(401, 'Unauthorized');
    return withCollection('users', (users) => {
      const user = users.find((row) => row['id'] === sub);
      return user ? respond(user) : failNow(401, 'Unauthorized');
    });
  }

  if (path === API.auth.logout && method === 'POST') {
    return respond({ ok: true });
  }

  if (path === API.auth.refresh && method === 'POST') {
    return failNow(501, 'Refresh tokens arrive with the real backend');
  }

  // --- Settings (single resource) --------------------------------------------
  if (path === API.settings.get && method === 'GET') {
    if (!db.has('settings')) {
      return http.get<Row>(`${environment.mockAssetPath}/settings.json`).pipe(
        tap((settings) => db.set('settings', [settings])),
        concatMap((settings) => timer(environment.mockDelayMs).pipe(map(() => new HttpResponse({ status: 200, body: settings })))),
      );
    }
    return respond(db.get('settings')?.[0]);
  }

  if (path === API.settings.update && method === 'PUT') {
    db.set('settings', [body ?? {}]);
    return respond(body);
  }

  // --- Newsletter subscribe ----------------------------------------------------
  if (path === API.newsletter.subscribe && method === 'POST') {
    const email = String(body?.['email'] ?? '');
    if (!email) return failNow(422, 'Validation failed', { email: ['The email field is required.'] });
    return withCollection('newsletter', (rows) => {
      const entry: Row = {
        id: `newsletter-${Date.now()}`,
        email,
        subscribed_at: new Date().toISOString(),
        status: 'subscribed',
      };
      db.set('newsletter', [...rows, entry]);
      return respond(entry, 201);
    });
  }

  // --- Bulk actions ------------------------------------------------------------
  if (path === API.posts.bulkDelete && method === 'POST') {
    const ids = (body?.['ids'] ?? []) as string[];
    return withCollection('posts', (rows) => {
      db.set('posts', rows.filter((row) => !ids.includes(String(row['id']))));
      return respond({ deleted: ids.length });
    });
  }

  if (path === API.posts.bulkPublish && method === 'POST') {
    const ids = (body?.['ids'] ?? []) as string[];
    return withCollection('posts', (rows) => {
      db.set(
        'posts',
        rows.map((row) =>
          ids.includes(String(row['id']))
            ? { ...row, is_published: true, status: 'published', published_at: new Date().toISOString() }
            : row,
        ),
      );
      return respond({ published: ids.length });
    });
  }

  // --- Collection CRUD -----------------------------------------------------------
  const listResources: Record<string, string> = {
    [API.posts.list]: 'posts',
    [API.categories.list]: 'categories',
    [API.tags.list]: 'tags',
    [API.comments.list]: 'comments',
    [API.users.list]: 'users',
    [API.media.list]: 'media',
    [API.newsletter.list]: 'newsletter',
    [API.activity.list]: 'activity-log',
  };

  if (listResources[path] && method === 'GET') {
    return withCollection(listResources[path], (rows) => of(paginate(rows, params)));
  }

  if (listResources[path] && method === 'POST') {
    const resource = listResources[path];
    const errors = validationErrors(resource, body);
    if (errors) return failNow(422, 'Validation failed', errors);
    return withCollection(resource, (rows) => {
      const id = `${resource.slice(0, -1)}-${Date.now()}`;
      const now = new Date().toISOString();
      const saved: Row = { id, created_at: now, updated_at: now, ...(body ?? {}) };
      db.set(resource, [...rows, saved]);
      return respond(saved, 201);
    });
  }

  // --- Item routes (/resource/:id or /resource/:id/:action) ---------------------
  const segments = path.split('/').filter(Boolean); // e.g. ['posts','post-01','publish']
  if (segments.length >= 2) {
    const [resourcePlural, id, action] = segments;
    const resource = listResources[`/${resourcePlural}`];
    if (resource) {
      if (method === 'GET') {
        return withCollection(resource, (rows) => {
          const row = rows.find((item) => String(item['id']) === id);
          return row ? respond(row) : failNow(404, 'Not found');
        });
      }
      if (method === 'PUT' || method === 'PATCH') {
        const errors = validationErrors(resource, body);
        if (errors) return failNow(422, 'Validation failed', errors);
        return withCollection(resource, (rows) => {
          const updated = rows.map((row) =>
            String(row['id']) === id ? { ...row, ...(body ?? {}), updated_at: new Date().toISOString() } : row,
          );
          db.set(resource, updated);
          return respond(updated.find((row) => String(row['id']) === id) ?? {});
        });
      }
      if (method === 'DELETE') {
        return withCollection(resource, (rows) => {
          db.set(resource, rows.filter((row) => String(row['id']) !== id));
          return respond({ deleted: true });
        });
      }
      if (method === 'POST' && action) {
        return withCollection(resource, (rows) => {
          const patch: Record<string, unknown> = {};
          if (action === 'publish') Object.assign(patch, { is_published: true, status: 'published', published_at: new Date().toISOString() });
          if (action === 'unpublish') Object.assign(patch, { is_published: false, status: 'draft', published_at: null });
          if (action === 'approve') patch['status'] = 'approved';
          if (action === 'reject') patch['status'] = 'rejected';
          if (action === 'spam') patch['status'] = 'spam';
          if (action === 'suspend') patch['status'] = 'suspended';
          if (action === 'activate') patch['status'] = 'active';
          const updated = rows.map((row) =>
            String(row['id']) === id ? { ...row, ...patch, updated_at: new Date().toISOString() } : row,
          );
          db.set(resource, updated);
          return respond(updated.find((row) => String(row['id']) === id) ?? {});
        });
      }
    }
  }

  console.warn(`[mock-api] no handler for ${method} ${req.url} — returning 404`);
  return failNow(404, `No mock handler for ${req.url}`);
};
