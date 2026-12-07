---
paths:
  - "**/__tests__/**"
  - "tests/**"
---

# Testing

- Tests live in a `__tests__/` folder next to the code they test (`app/modules/__tests__/numbers.test.ts`), import via path aliases. Helpers shared between tests go in `tests/shared/` (import as `tests/shared/...`)
- Always run tests via `yarn test` / `yarn test:watch` (never `jest` / `npx jest` directly): the scripts set `TZ=Europe/Belgrade`, and a test fails without it
- Test data for DB rows and query results comes from typed factories in `tests/shared/fixtures.ts` (`makeWallet`, `makeTransaction`, ...); add a factory there for a new shape instead of casting with `as`, so schema changes break type checking
- Yup schemas: check field errors with `validationErrors` from `tests/shared/validationErrors.ts`
- Only unit tests for logic for now: no component tests (no React Native Testing Library). Move a decision out of a component into a function in `modules/` and test that
- Bug fixes: write the failing test first, then fix
