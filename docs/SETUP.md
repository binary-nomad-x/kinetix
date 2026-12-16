# Setup

## Prerequisites

- Node.js 18+ (CI uses Node 18)
- npm
- Google Chrome or Chromium for headless Karma tests

## Install and run

```bash
npm install
npm run dev          # ng serve --port=4500 --configuration development
```

Open <http://localhost:4500/>. The development server reloads on source changes.

Demo login: username `admin`, password `password`. Authentication is a frontend-only demo (`fake-jwt-token` in `localStorage`).

## Build

```bash
npm run build        # ng build, production configuration
```

Output: `dist/kinetix` (unchanged — this is what Netlify serves).

The build reports two non-fatal warnings: the initial bundle exceeds the 500 kB warning budget, and Tailwind skips four nested `&` selectors. Neither blocks deployment.

## Test

```bash
npm test                                          # watch mode
npm test -- --watch=false --browsers=ChromeHeadless # single run, CI-style
```

Specs live beside the code as `*.spec.ts`. `tsconfig.spec.json` needs at least one spec file, so do not delete all specs.

## Other scripts

```bash
npm run format       # Prettier on src/**/*.{ts,html,css}
npm run watch        # development build in watch mode
npm run ng -- <args> # direct Angular CLI access
```

`npm run lint` exists in `package.json` and CI but the Angular `lint` target is not configured yet; see `.ai/AGENT_TASKS.md` for the follow-up.

## Project conventions

Read `.ai/CONVENTIONS.md` before adding files. In short: `kebab-case` files, `*.page.ts` for routed pages, `*.component.ts` for child components, barrels in every feature/shared/store folder, and Conventional Commits.

## Deployment

Netlify serves the `dist/kinetix` production build. No build output path was changed by the refactor. API integration and CORS configuration are tracked as `DEPLOY-001` in `.ai/AGENT_TASKS.md`.
