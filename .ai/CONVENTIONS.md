# Conventions

## Naming

- Files: `kebab-case.ts` / `.html` / `.css`.
- Classes, interfaces, types: `PascalCase`. Variables, functions, properties: `camelCase`. Constants: `UPPER_SNAKE_CASE`.
- One component, service, or utility per file.
- Routed pages: `*.page.ts` (`post-list.page.ts`, `login.page.ts`). Non-routed components: `*.component.ts`.
- NgRx files: `posts.actions.ts`, `posts.reducer.ts`, `posts.effects.ts`, `posts.selectors.ts`, `posts.state.ts`.
- Constants files: `*.constants.ts` — action type strings, route paths, API paths, feature keys.

## NgRx naming

- Actions: imperative intent (`loadPosts`, `addPost`, `updatePost`, `deletePost`) plus `...Success` / `...Failure`.
- Action type strings live in `POSTS_ACTION_TYPES` and follow `[Posts] Verb Subject [Outcome]`.
- Selectors always start with `select` (`selectAllPosts`, `selectPostsError`, `selectPostById`).
- Effects end with `$` (`loadPosts$`) and always map failures to the matching `...Failure` action.

## Imports and barrels

- Import order: Angular first → third-party (Material, NgRx, RxJS) → local aliases (`@core`, `@shared`, `@features`, `@env`) → relative files.
- Cross-feature imports must go through the target feature's `index.ts` barrel: `import { Post } from '@features/posts'`.
- Within a feature, prefer its sub-barrels (`@features/posts/models`, `@features/posts/store`).
- Every feature, shared, and store folder has an `index.ts`. Folders with 3+ files must have one.
- No deep relative imports into another feature (`../../other-feature/...`).

## Forms

- Use Reactive Forms with `fb.nonNullable.group(...)` so raw values need no null checks.
- Validate required fields with `Validators.required`; slugs additionally with `Validators.pattern(/^[a-z0-9-]+$/)`.
- Show `mat-error` only when the control is invalid **and** touched.
- Map form values explicitly into the domain model; never spread untyped `form.value` into a model.

## Commits

Conventional Commits: `type(scope): subject` — for example `refactor(posts): move store into feature folder`.

Allowed types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`. Keep the subject imperative and under 72 characters.

## Do / Don't

| Do | Don't |
| --- | --- |
| Put route paths and action strings in `*.constants.ts` | Hard-code `'/edit'` or `'[Posts] Load Posts'` in components |
| Keep mock data in `services/post.mock.ts` with a TODO marker | Fetch mock data from `assets/` when the API phase replaces it |
| Use `PostError` / `unknown` and `toPostError` | Use `any` in actions, effects, or components |
| JSDoc one line on public services, actions, selectors | Narration comments like `// ✅ Add this` |
| Update `.ai/AGENT_TASKS.md` when work moves | Leave stale handoff state for the next agent |
| Run build and tests before handoff | Commit a broken import path |
