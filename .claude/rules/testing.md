---
paths:
  - "**/__tests__/**"
  - "tests/**"
---

# Testing

- Tests live in a `__tests__/` folder next to the code they test (`app/modules/__tests__/numbers.test.ts`), import via path aliases. Helpers shared between tests go in `tests/shared/` (import as `tests/shared/...`)
- Always run tests via `yarn test` / `yarn test:watch` / `yarn test:tz` (never `jest` / `npx jest` directly): the scripts set `TZ`, and a test fails without it
- Test data for DB rows and query results comes from typed factories in `tests/shared/fixtures.ts` (`makeWallet`, `makeTransaction`, ...); add a factory there for a new shape instead of casting with `as`, so schema changes break type checking
- Yup schemas: check field errors with `validationErrors` from `tests/shared/validationErrors.ts`
- No component tests (no React Native Testing Library). Move a decision out of a component into a function in `modules/` and test that
- Bug fixes: write the failing test first, then fix

## Database tests

- Services, queries and transactions are tested against a real in-memory database, in `*.db.test.ts` files: call `useTestDb()` from `tests/shared/testDb.ts` inside `describe`, and put `jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);` in the test file. Don't mock Drizzle or the services
- Every test starts from the migrated seed data (user 1, wallets 1 and 2, default categories and types); set up the rest with Drizzle's sync API (`.run()`, `.all()`, `.get()`)
- `ORDER BY` whenever row order matters: Node's SQLite is not the version expo-sqlite bundles, and without it the order may differ
- Don't use SQL features newer than expo-sqlite's SQLite version: the test would pass and the app would fail
- Only the sync API Drizzle uses is supported; the async expo-sqlite API (backup/restore) is not
- When a database test shows a bug, confirm it on the device or in the code before fixing

## Time zone tests

- Code that must work in any time zone gets its tests in `*.tz.test.ts`: `yarn test` runs them in Belgrade, `yarn test:tz` in New York. Build expected values with local date functions, never with a hard-coded offset like `+01:00`
- Changing `process.env.TZ` inside a test has no effect in Jest; use the script
