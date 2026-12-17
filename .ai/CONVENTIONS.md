# CONVENTIONS

## Code style
- Angular 17 standalone APIs; keep components small and feature-scoped.
- Strict TypeScript. No `any`; use `unknown` and narrow.
- Prefer typed Reactive Forms (`FormBuilder.nonNullable.group`).
- Use feature barrel exports (`@features/*`, `@core/*`, `@shared/*`, `@env/*`).
- Keep templates free of arrow functions/complex logic; move logic to component methods.

## UX/UI
- Use shared components for common patterns (page header, search, pagination, empty/loading states, status badges, confirm dialog, toasts).
- Forms must show labels, hints where helpful, inline validation, and disabled/loading submit states.
- Destructive actions require confirmation dialogs.
- User-visible success/failure should use `NotificationService` toasts, not `alert()`.
- Layouts must be responsive (desktop/tablet/mobile).

## Data/state
- Mutations flow through NgRx actions/effects where a slice exists.
- Components should not call HTTP directly except narrowly isolated read-only cases already established; prefer repositories.
- Do not hardcode API URLs/endpoints outside config/constants.

## Security
- Never use `bypassSecurityTrustHtml`.
- Render rich content only through the sanitization utilities/pipes.
- Do not trust API/mock HTML; allowlist tags/attributes/URL protocols.

## Files/docs
- Update `.ai/*` docs when architecture/state/contracts change.
- Do not claim a real backend or real upload when behavior is mock/local.
