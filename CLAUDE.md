# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SpendyFly — a React Native (Expo, version in package.json) expense tracking app with local-first SQLite storage via Drizzle ORM. All data stays on-device.

## Commands

```bash
yarn start              # Start Expo dev server
yarn android            # Build & install DEBUG APK on device/emulator
yarn ios                # Build & install DEBUG on iOS simulator
yarn apk                # Build RELEASE APK locally as Preview variant (side-by-side install)
yarn apk_eas            # Build Preview APK via EAS (side-by-side install)
yarn apk_prod           # Build production app-bundle via EAS (Play Store)
yarn prebuild           # Regenerate native android/ + ios/ projects
yarn db:generate        # Generate Drizzle migrations from schema changes
yarn db:customMigrate   # Generate custom migration file
yarn test               # Run Jest tests once (jest-expo preset, TZ=Europe/Belgrade)
yarn test:watch         # Run Jest in watch mode
yarn test:tz            # Run only *.tz.test.ts, in TZ=America/New_York
yarn lint               # Run ESLint on the whole repo, same as CI (config in eslint.config.js)
```

Always run tests via `yarn test` / `yarn test:watch`, never `jest` / `npx jest` directly: tests need the `TZ` the scripts set.

## Rules by Area

Detailed rules live in `.claude/rules/` and load automatically when a matching file is read or edited. Before starting work in an area (e.g. writing a new test file), read its rules file first:

| File | Area |
|---|---|
| `.claude/rules/conventions.md` | Always: comments, types, dependencies, UI, plans |
| `.claude/rules/testing.md` | Tests: location, fixtures, what to test |
| `.claude/rules/database.md` | Schema, migrations, services, date storage |
| `.claude/rules/build.md` | Build variants, EAS, babel/metro config, native folders |

## Architecture

### Data Flow

UI Components → Formik Forms → TanStack React Query (mutations/queries in `app/queries/`) → Service layer (`app/services/`) → Drizzle ORM → Expo SQLite

### State Management

- **Server/async state**: TanStack React Query v5 — query hooks live in `app/queries/` (transactions, wallets, categories, types, user, transfers, upcomingPayments)
- **Local UI state**: React Context providers, all composed in `App.tsx`:
  - `ThemeProvider` — light/dark/auto theme, persisted via expo-secure-store
  - `DashboardOptionsProvider` — dashboard display preferences
  - `LeftHandedModeProvider` — which side floating action buttons sit on (`useLeftHandedMode`)
  - `PinCodeStatusProvider` — PIN lock authentication state
  - `AlertPromptProvider` — global alert dialogs
  - `ActionSheetProvider` — bottom sheet modals

### App Startup

`App.tsx` runs migrations via `useMigrations`. If opening or migrating the database fails, it shows `InitializationRecoveryScreen` (`app/features/startup/`) instead of the app. Once ready, it catches up upcoming payment instances and runs the daily automatic backup (also on going to background).

### Navigation

React Navigation v7 with nested navigators:
- `RootNavigator` → switches between `AuthNavigator` (PIN screen) and `AppNavigator`
- `AppNavigator` → stack containing `HomeNavigator` (bottom tabs: Balance, Upcoming, Settings) and modal screens (transaction and transfer forms, search and filters, wallet/category/PIN/dashboard settings, export/import, upcoming payment form/details/manage list, about)
- Route types defined in `app/navigation/routes.ts`

### Localization

`app/i18n/` sets up i18next before the UI renders: the saved language, then the phone's language, then English. It also sets the `date-fns` locale and the default Yup messages. Languages are registered in `languages.ts`, texts are in `locales/`, and changing the language restarts the app. Text rules are in `.claude/rules/conventions.md`.

### Feature Modules

Code is organized by feature in `app/features/`, each with `modules/` for logic and `ui/` for screens:
- `balance/` — transactions, transfers, wallet management, charts
- `upcomingPayments/` — recurring/one-off payments, instances, paying and linking transactions
- `pinCode/` — PIN authentication
- `settings/` — app settings, backup/restore and automatic backup
- `startup/` — database recovery screen

Shared UI components in `app/components/`, shared utilities in `app/modules/`.

## Path Aliases

Configured in both `tsconfig.json` and `babel.config.js` (module-resolver):

| Alias | Path |
|-------|------|
| `components/*` | `app/components/*` |
| `constants/*` | `app/constants/*` |
| `modules/*` | `app/modules/*` |
| `navigation/*` | `app/navigation/*` |

Also: `db` resolves to `./db/`, `app/` is used directly for deeper imports like `app/features/`, `app/theme/`, `app/context/`.

## Key Conventions

- Forms use Formik + Yup validation schemas
- Theme-aware styles via `useThemedStyles` hook from `app/theme/useThemedStyles`
- Database: Drizzle ORM schema in `db/schema.ts`, migrations in `drizzle/` (details in `.claude/rules/database.md`)
