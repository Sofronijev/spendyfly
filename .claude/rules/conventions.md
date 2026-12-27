# Conventions

Applies to all work in this repo.

## Code

- **Comments:** default to none. One short line only for a non-obvious "why" (ordering constraint, platform quirk). A one-line `/** */` usage hint only when misuse is easy and not visible from the code. No JSDoc blocks, no narration.
- **Types:** fix mismatches at the root (type definitions, schema, narrowing). Never `as X` casts; mention one only if a proper fix is impossible.
- **Dependencies:** don't add packages. Solve with existing ones; if a new one would clearly help, propose it and let the user decide.
- **Package manager:** yarn only, never npm. A `package-lock.json` is a mistake.

## UI

- **Text:** user-facing strings go in `app/i18n/locales/`, in every language, grouped per feature (e.g. `linkPayment`), with `{{param}}` for dynamic text and plural forms through `count`. No hardcoded text in components.
- **Translations:** the AI writes them. When a text is added or changed, update every language in the same change.
- Translate by context, never word for word: first check where the text is shown (button, title, alert, label) and what it does there, then write what sounds natural in that language and fits the space.
- Serbian is impersonal: no "ti" or "Vi", no gendered past tense ("Sačuvano", not "Sačuvao si"). Buttons are short commands ("Sačuvaj", "Obriši"). Terms: balance = stanje, transfer = prenos, expense = trošak, upcoming payment = planirano plaćanje, backup = (rezervna) kopija.
- Components use `t` from `useTranslation()`, other code imports `t` from `app/i18n`, never from `i18next`.
- Default wallet, category and subcategory names go through `modules/seedNames` when read from or saved to the database.

- Forms use what the UI shows: prefilled values come from the selected (or default) wallet, never a hidden swap such as picking a wallet by currency. Ask before adding any heuristic that overrides the visible selection.

## Workflow

- Feature plans and design notes go in `.plans/` (gitignored). `docs/` is public and holds only `DEVELOPMENT.md` and `screenshots/`.
