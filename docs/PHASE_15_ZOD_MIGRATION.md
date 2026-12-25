# Phase 15 — Zod v4 & Resolver Migration

- **Upgraded:** `zod` `3.25.76` → `^4.6.7` and `@hookform/resolvers` `3.10.0` → `^7.0.29` (peer-compatible with `zod@^4.0.0` and `react-hook-form@7.94.0`).
- **Compatibility Fix Applied:** In Zod v4, `z.coerce.number()` infers `unknown` as its input type, causing a `Resolver` type mismatch in `apps/web/src/pages/authority/AuthoritySettingsPage.tsx`. Updated `categoryCreateSchema.default_priority_weight` in `apps/web/src/schemas/forms.ts` to `z.number().int().min(1).max(50)` and `AuthoritySettingsPage.tsx` to `register('default_priority_weight', { valueAsNumber: true })`.
- **Unit Tests Added:** `apps/web/tests/forms.test.ts` (`4/4` passing via `npm test`).
