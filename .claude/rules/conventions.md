# Conventions

Applies to all work in this repo.

## Code

- **Comments:** default to none. One short line only for a non-obvious "why" (ordering constraint, platform quirk). A one-line `/** */` usage hint only when misuse is easy and not visible from the code. No JSDoc blocks, no narration.
- **Types:** fix mismatches at the root (type definitions, schema, narrowing). Never `as X` casts; mention one only if a proper fix is impossible.
- **Dependencies:** don't add packages. Solve with existing ones; if a new one would clearly help, propose it and let the user decide.
- **Package manager:** yarn only, never npm. A `package-lock.json` is a mistake.

## UI

- **Text:** user-facing strings go in `app/constants/strings.ts`, grouped per feature (e.g. `linkPaymentStrings`), with functions for dynamic text. No hardcoded text in components.

- Forms use what the UI shows: prefilled values come from the selected (or default) wallet, never a hidden swap such as picking a wallet by currency. Ask before adding any heuristic that overrides the visible selection.

## Workflow

- Feature plans and design notes go in `.plans/` (gitignored). `docs/` is public and holds only `DEVELOPMENT.md` and `screenshots/`.
