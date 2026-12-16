# Kinetix

**Kinetix** is an open-source Angular 17 blog management system — a complete blog platform with a **public client blog** and a **full admin management panel**, built as a learning-first, production-shaped project.

> **Current status:** Frontend-complete with a mock API layer. The app ships with a full client blog, an admin panel, NgRx state, mock authentication, and JSON-backed mock data. A Laravel or Node.js REST API will be integrated in a future phase — the repository layer is already HTTP-ready.

---

## ✨ What's Inside

Kinetix is split into two clearly separated areas:

### 🌐 Client — Public Blog
- Home / landing page with hero, featured and latest posts
- Paginated post list with category, tag, author filters, search and sort
- Post detail page with rendered content, author card, tags, reading time, related posts and comments
- Category, tag, and author archive pages
- Search results page
- Static pages: About, Contact, Privacy, Terms
- Newsletter subscribe (mock)
- Friendly 404 page
- Only **published** posts are visible on the client

### 🛠️ Admin — Blog Management Panel
- Mock JWT login with role-based guards (`admin`, `editor`, `author`)
- Dashboard with stat cards and recent activity
- Posts management: table, filter, search, bulk actions, create, edit, delete
- Full post editor: reactive form, validation, auto-slug, tags multi-select, featured image, SEO fields, draft/published/scheduled status
- Categories CRUD
- Tags CRUD
- Comments moderation: approve, reject, spam, reply
- Media library (mock upload)
- Users / authors management with roles
- Site settings
- Profile page
- Activity log

---

## 🧱 Tech Stack

- **Angular** 17.3.12
- **TypeScript** (strict)
- **Angular Material** + SCSS
- **RxJS**
- **NgRx** (store, effects, entity)
- **Reactive Forms**
- **Git & GitHub**
- **Netlify** — deployment

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (opens http://localhost:4200)
npm run dev
```

The app reloads automatically on file changes.

### Mock Admin Credentials

| Role   | Email                  | Password    |
|--------|------------------------|-------------|
| Admin  | admin@kinetix.test     | admin123    |
| Editor | editor@kinetix.test    | editor123   |
| Author | author@kinetix.test    | author123   |

Admin panel: `http://localhost:4200/admin`
Client blog: `http://localhost:4200/`

---

## 📜 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server and open the browser on port 4200 |
| `npm run start` | Start dev server on port 4200 |
| `npm run build` | Production build → `dist/kinetix/` |
| `npm run build:dev` | Development build |
| `npm run watch` | Development build in watch mode |
| `npm run test` | Run unit tests |
| `npm run test:ci` | Run unit tests headless (CI) |
| `npm run lint` | Lint the project |
| `npm run clean` | Remove `dist/`, `.angular/` and Angular cache |

---

## 🗂️ Project Structure

```
kinetix/
├── .ai/                          # Agent context & memory (read this first)
├── docs/                         # Human-facing setup & roadmap
├── src/
│   ├── app/
│   │   ├── core/                 # Singleton services, guards, interceptors, store config
│   │   │   ├── services/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   └── store/
│   │   ├── shared/               # Reusable, stateless UI + utils + pipes
│   │   │   ├── components/
│   │   │   ├── models/
│   │   │   ├── pipes/
│   │   │   ├── directives/
│   │   │   └── utils/
│   │   ├── features/
│   │   │   ├── blog/             # Public client blog
│   │   │   │   ├── pages/
│   │   │   │   ├── components/
│   │   │   │   ├── store/
│   │   │   │   ├── models/
│   │   │   │   ├── services/     # repositories (mock + http stub)
│   │   │   │   ├── layout/
│   │   │   │   ├── blog.routes.ts
│   │   │   │   └── index.ts
│   │   │   └── admin/            # Blog management panel
│   │   │       ├── pages/
│   │   │       ├── components/
│   │   │       ├── store/
│   │   │       ├── layout/
│   │   │       ├── admin.routes.ts
│   │   │       └── index.ts
│   │   ├── app.routes.ts         # Lazy-loads feature routes
│   │   ├── app.config.ts         # Bootstrap providers
│   │   └── app.component.ts
│   ├── assets/
│   │   └── mock/                 # JSON mock data (posts, categories, tags, comments, users, media, settings)
│   ├── environments/
│   ├── styles/
│   └── main.ts
└── README.md
```

**Path aliases** (configured in `tsconfig.json`): `@core/*`, `@shared/*`, `@features/*`, `@env/*`.

---

## 🧠 For AI Agents & Contributors

This repository keeps an explicit, machine-readable memory in `.ai/`. **Read these before changing code:**

- [Project context](.ai/PROJECT_CONTEXT.md) — single source of truth, phase, stack, handoff protocol
- [Agent tasks](.ai/AGENT_TASKS.md) — Now / Next / Blocked / Done; primary handoff artifact
- [Architecture](.ai/ARCHITECTURE.md) — layering, data flow, how to add a feature
- [State map](.ai/STATE_MAP.md) — NgRx slices, actions, effects, selectors
- [API contract](.ai/API_CONTRACT.md) — models and planned REST endpoints
- [Conventions](.ai/CONVENTIONS.md) — naming, imports, forms, commits
- [Decisions](.ai/DECISIONS.md) — ADR log
- [Glossary](.ai/GLOSSARY.md) — domain terms

Human-facing guides: [Setup](docs/SETUP.md) · [Roadmap](docs/ROADMAP.md) · [Docs index](docs/README.md).

### How to Resume Work

1. Read `.ai/PROJECT_CONTEXT.md` — project summary, current phase, handoff protocol.
2. Read `.ai/AGENT_TASKS.md` — pick the highest-priority item under **Now** or **Next**.
3. Read `.ai/STATE_MAP.md` before touching NgRx state.
4. Work. After finishing, update `.ai/AGENT_TASKS.md`, update `.ai/STATE_MAP.md` / `.ai/API_CONTRACT.md` if relevant, add an ADR for architectural choices, and refresh the "Last updated" line in `.ai/PROJECT_CONTEXT.md`.

---

## 🏛️ Architecture

The app currently runs **without a backend**. The frontend uses JSON mock files served through a **mock HTTP interceptor** and a **repository abstraction** so a real API can be dropped in later with a single config change.

Current:

```
Angular Components
       ↓
   NgRx Store
       ↓
  Angular Services (Repositories)
       ↓
   HTTP Client
       ↓
Mock API Interceptor → src/assets/mock/*.json
```

Planned:

```
Angular Components
       ↓
   NgRx Store
       ↓
  Angular Services (Repositories)
       ↓
   HTTP Client
       ↓
Laravel / Node.js REST API
       ↓
   Database
```

### Switching from Mock to Real API

1. Set `useMockApi: false` in `ApiConfigService` (or environment file).
2. Configure `environment.apiUrl`.
3. Remove `mockApiInterceptor` from `app.config.ts`.

Repositories already return `Observable<T>`, so **no feature code changes are needed**.

---

## 🧩 The `Post` Model

The main blog entity currently contains:

```ts
interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  description: string;        // HTML or Markdown
  featured_image: string | null;
  category_id: string;
  tag_ids: string[];
  author_id: string;
  is_published: boolean;
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  published_at: string | null;
  created_at: string;
  updated_at: string;
  reading_time: number;
  views: number;
  meta_title?: string;
  meta_description?: string;
  og_image?: string;
}
```

Related models: `Category`, `Tag`, `Comment`, `User`, `MediaItem`, `SiteSettings`.

---

## 🗺️ Roadmap

```
Phase 1  Angular Fundamentals                ✅ Done
   ↓
Phase 2  RxJS + Reactive Forms               ✅ Done
   ↓
Phase 3  NgRx State Management               ✅ Done
   ↓
Phase 4  Full Blog System (Client + Admin)   ✅ Done (mock API)
   ↓
Phase 5  Real REST API (Laravel / Node.js)   ⏳ Next
   ↓
Phase 6  Authentication & Authorization      ⏳ Planned
   ↓
Phase 7  Production Deployment               ⏳ Planned
```

See [docs/ROADMAP.md](docs/ROADMAP.md) for details.

---

## 🧪 Testing

```bash
npm run test        # unit tests (watch)
npm run test:ci     # headless unit tests
```

End-to-end testing will be added later with Playwright or Cypress.

---

## 🚢 Deployment

The frontend is deployed on **Netlify**. Build command:

```bash
npm run build
```

Publish directory:

```
dist/kinetix
```

Once the backend API is live, the production frontend will be connected to it by updating the environment API URL.

---

## 🤝 Contributing (Open Source)

Kinetix is open source and welcomes contributions — code, docs, bug reports, ideas, and feedback.

### Ways to Contribute

- 🐛 **Report bugs** — open an issue with steps to reproduce
- 💡 **Suggest features** — open an issue describing the use case
- 📝 **Improve docs** — README, `.ai/` files, `docs/`
- 🧑‍💻 **Submit code** — fix bugs or implement roadmap items
- 🎨 **UI/UX** — improve styling, accessibility, responsiveness
- 🌍 **Translations** — help make Kinetix multilingual

### Contribution Workflow

1. **Fork** the repository.
2. **Create a branch**: `git checkout -b feat/your-feature` or `fix/your-bug`.
3. **Follow conventions** — see [`.ai/CONVENTIONS.md`](.ai/CONVENTIONS.md).
4. **Keep changes focused** — one feature or fix per PR.
5. **Update `.ai/` files** if you change architecture, state, or API contract.
6. **Run checks**:
   ```bash
   npm run build
   npm run test:ci
   npm run lint
   ```
7. **Commit** using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat(posts): add bulk publish action`
   - `fix(comments): correct pagination count`
   - `docs(readme): update setup section`
   - `refactor(core): simplify auth guard`
8. **Open a Pull Request** describing what changed and why. Link related issues.

### Commit Types

| Type | Use for |
|------|---------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `test` | Adding or updating tests |
| `chore` | Build process, dependencies, tooling |
| `perf` | Performance improvement |

### Code Style

- TypeScript **strict mode**, no `any`.
- **Standalone components** everywhere.
- **Reactive Forms** for all forms.
- **NgRx** for shared state — no ad-hoc services for global state.
- **Barrel exports** (`index.ts`) in every feature and shared folder.
- **Path aliases** — use `@core/`, `@shared/`, `@features/` instead of deep relative paths.
- **One component / service / util per file.**
- **JSDoc one-liner** on public services, actions, and selectors.
- **No empty folders or placeholder files.**

### Good First Issues

Look for issues tagged [`good first issue`](../../labels/good%20first%20issue) or [`help wanted`](../../labels/help%20wanted). These are scoped, well-described tasks ideal for first-time contributors.

### Reporting Bugs

Open an issue with:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Browser + OS
- Console errors (if any)

### Security

If you find a security issue, **do not open a public issue**. Contact the maintainers privately first.

---

## 📚 Resources

- [Angular Documentation](https://angular.io/)
- [Angular Component Interaction](https://v17.angular.io/guide/component-interaction)
- [NgRx Documentation](https://ngrx.io/)
- [RxJS Documentation](https://rxjs.dev/)
- [Angular Material](https://material.angular.io/)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

## 📄 License

This project is open source. Add your preferred license file (e.g., `LICENSE` with MIT) to the repository root.

---

**Kinetix** started as a learning project, but the goal is to become a complete, real-world open-source blog management system with an Angular frontend and a production-ready backend API. Contributions of all sizes are welcome.
