# Blank Screen Diagnosis — 2026-12-16

Symptom: `npm run dev` (`ng serve --open --port 4500`) compiled with zero errors, but the browser showed a blank page.

## 1. Runtime evidence (captured, not guessed)

The dev server on port 4500 was exercised with headless Chrome (`--dump-dom --enable-logging=stderr --virtual-time-budget=10000`). **Browser console output before the fix:**

```
[INFO:CONSOLE] "[vite] connecting...", source: http://localhost:4500/@vite/client
[INFO:CONSOLE] "Application bootstrap failed: NullInjectorError: NullInjectorError: No provider for _PostMockRepository!", source: http://localhost:4500/main.js
[INFO:CONSOLE] "[vite] connected.", source: http://localhost:4500/@vite/client
```

DOM dump before the fix: `<app-root></app-root>` present but **inner length 0** — confirmed blank screen caused by a runtime DI crash, not by routing or CSS.

## 2. Root cause

`src/app/core/providers/repositories.provider.ts` provided each abstract repository (`PostRepository`, `CategoryRepository`, …) with `useFactory` whose `deps` included the concrete `*MockRepository` / `*HttpRepository` classes. Those concrete classes are `@Injectable()` **without** `providedIn: 'root'` and were never registered as providers, so the first injection of `PostRepository` (via `BlogDataService` → home page) threw `NullInjectorError` during bootstrap and the app rendered nothing.

Why it went unnoticed earlier: production/dev **builds** don't exercise DI at compile time, the Karma specs provide the mock class directly in `TestBed`, and earlier smoke tests only asserted HTTP 200s — never rendered DOM.

## 3. Fix (single file, no rewrites)

Registered every concrete mock/HTTP repository class in `REPOSITORY_PROVIDERS` ahead of the factory entries so the factories' `deps` resolve. `ActivityRepository` already used `useClass` and was fine.

While verifying, one benign Chrome console suggestion was also fixed by adding `autocomplete="email"` / `autocomplete="current-password"` to the login inputs (removes the only console noise on `/admin/login`).

## 4. Bootstrap-chain checklist (all 15 root causes)

| # | Check | Result | Location |
| --- | --- | --- | --- |
| 1 | `provideRouter(routes)` present | ✅ | `app.config.ts:22` |
| 2 | `<router-outlet>` in AppComponent | ✅ | `app.component.html:1` |
| 3 | Root `path: ''` exists | ✅ | `app.routes.ts:4` |
| 4 | Blog layout renders `<router-outlet>` | ✅ | `blog-layout.component.html:22` |
| 5 | Blog layout has `path: ''` child (home) | ✅ | `blog.routes.ts:9` |
| 6 | Animations provider present | ✅ | `app.config.ts:23` (`provideAnimations()`) |
| 7 | `provideStore`/`provideEffects` valid | ✅ 9 reducers + 8 effect classes | `app.config.ts:20-36` |
| 8 | Guard returning false on blog routes | ✅ no guards on blog; admin only | `app.routes.ts`, `admin.routes.ts` |
| 9 | `bootstrapApplication` called | ✅ | `main.ts:5` |
| 10 | AppComponent standalone | ✅ | `app.component.ts:7` |
| 11 | `index.html` has `<app-root>` + `<base href="/">` | ✅ | `index.html:6,13` |
| 12 | Lazy files export expected symbols | ✅ `BLOG_ROUTES`, `ADMIN_ROUTES` | `blog.routes.ts:8`, `admin.routes.ts:11` |
| 13 | Constructor/init throwing before render | ❌ → fixed | `repositories.provider.ts` (NullInjectorError above) |
| 14 | CSS hiding app-root/outlet | ✅ no hiding rules | `styles/styles.css`, component styles |
| 15 | zone.js missing | ✅ in `angular.json` polyfills | `angular.json:19-21` |

Store config note: reducers/effects are registered directly in `app.config.ts` (ADR-017); there is no `core/store/app.reducers.ts` — intentional, documented deviation.

## 5. Verification proof (post-fix)

Headless Chrome DOM dumps + Puppeteer (puppeteer-core driving the installed Chrome) after the fix:

| Check | Result |
| --- | --- |
| `/` renders | ✅ app-root innerHTML 38 KB; contains "Practical Angular" (hero), "Latest posts", post cards with "Read more", "min read", newsletter form |
| `/blog` renders | ✅ 58.6 KB; 9 post cards per page + pagination |
| `/blog/post/mastering-angular-17-standalone-components` | ✅ 31.6 KB; comments section renders |
| `/admin` unauthenticated | ✅ redirects to `/admin/login?returnUrl=%2Fadmin`, login page renders |
| Login `admin@kinetix.test / admin123` | ✅ navigates to `/admin`, dashboard stat cards render |
| `/admin/posts` | ✅ table with select-all + bulk delete renders |
| `/nonexistent-page` | ✅ 404 page renders |
| Console errors on all pages | ✅ **0** |

Screenshots in `.ai/screenshots/`: `home.png`, `blog-list.png`, `post-detail.png`, `admin-redirect.png`, `admin-dashboard.png`, `admin-posts.png`.

Re-runnable proof harness: `node scripts/verify-rendering.mjs` (requires the dev server on port 4500; uses `puppeteer-core` — a dev-only verification dependency, not shipped with the app).

## 6. Follow-ups discovered

- None blocking. The dev script stays on port 4500 as requested.
