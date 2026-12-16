# Roadmap

The project evolves through these stages. Kinetix is currently in Phase 3; Phase 4 is the next logical step.

| Phase | Focus | Status | Notes |
| --- | --- | --- | --- |
| 1 | Angular Fundamentals | Complete | Standalone components, routing, CRUD UI, Angular Material |
| 2 | RxJS + Reactive Forms | Complete | Observables, `BehaviorSubject`, validation, multi-step form |
| 3 | NgRx State Management | In progress | Store slice, actions, reducer, effects, selectors; modular refactor complete |
| 4 | Real REST API | Next | Laravel or Node.js; endpoints defined in `.ai/API_CONTRACT.md` |
| 5 | Authentication | Planned | Replace demo `admin/password` login with real tokens and roles |
| 6 | Production Deployment | Planned | Netlify frontend already live; connect production API and CORS |

Original phase diagram (preserved from the README):

```text
Phase 1
Angular Fundamentals
       ↓
Phase 2
RxJS + Reactive Forms
       ↓
Phase 3
NgRx State Management
       ↓
Phase 4
Real REST API
       ↓
Phase 5
Authentication
       ↓
Phase 6
Production Deployment
```

Detailed, actionable items live in [`.ai/AGENT_TASKS.md`](../.ai/AGENT_TASKS.md). Architectural rationale lives in [`.ai/DECISIONS.md`](../.ai/DECISIONS.md).
