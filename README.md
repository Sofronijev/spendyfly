<p align="center">
  <img src="app/assets/icon.png" width="96" alt="SpendyFly icon" />
</p>

<h1 align="center">SpendyFly</h1>

<p align="center">
  Local-first expense tracker for Android, built with React Native &amp; Expo.<br/>
  All data stays on the device: no account, no server, works offline.
</p>

<p align="center">
  <a href="https://play.google.com/store/apps/details?id=com.misurapps.spendyfly">
    <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" height="64" alt="Get it on Google Play" />
  </a>
</p>

<p align="center">
  <a href="https://github.com/Sofronijev/spendyfly/actions/workflows/ci.yml"><img src="https://github.com/Sofronijev/spendyfly/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI status" /></a>
  <img src="https://img.shields.io/github/package-json/dependency-version/Sofronijev/spendyfly/expo?label=Expo&logo=expo" alt="Expo version" />
  <img src="https://img.shields.io/github/package-json/dependency-version/Sofronijev/spendyfly/react-native?label=React%20Native&logo=react" alt="React Native version" />
  <img src="https://img.shields.io/github/package-json/dependency-version/Sofronijev/spendyfly/dev/typescript?label=TypeScript&logo=typescript" alt="TypeScript version" />
</p>

## Screenshots

<table>
  <tr>
    <td><img src="docs/screenshots/overview.jpg" width="200" alt="Wallets and monthly overview" /></td>
    <td><img src="docs/screenshots/upcoming.jpg" width="200" alt="Upcoming payments (dark mode)" /></td>
    <td><img src="docs/screenshots/charts.jpg" width="200" alt="Spending and balance trend charts" /></td>
    <td><img src="docs/screenshots/privacy.jpg" width="200" alt="Backup and restore" /></td>
  </tr>
</table>

## Features

- Multiple wallets with transfers between them
- Income and expense transactions with categories, types and search
- Monthly overview and balance history charts
- Upcoming and recurring payments (daily, weekly, monthly, yearly or custom interval): pay, skip or link them to a transaction, with a badge for missed or due-today payments
- PIN lock
- Daily automatic backup on the device: keeps the latest and previous copy, checks each copy's integrity before keeping it, and warns when backups stop or storage runs low
- Manual export / import of the database file, restore from an automatic backup
- Recovery screen if the database can't be read
- Customizable dashboard: show or hide the total balance, monthly summary, balance trend chart, upcoming payment alerts and recent transactions
- Hide balances with one tap when someone is looking at the screen
- Light, dark and auto theme, configurable number separators
- Available in 9 languages: follows the phone's language or the one chosen in settings
- Left-handed mode: floating action buttons move to the left side of the screen
- Fully offline: no account, no backend, no tracking

## Tech Stack

| Area | Tools |
|---|---|
| Core | React Native, Expo, TypeScript (strict) |
| Data | expo-sqlite, Drizzle ORM, migrations run automatically on app start |
| State | TanStack Query v5 for data, React Context for UI state |
| Forms | Formik + Yup |
| Navigation | React Navigation v7 (stack, bottom tabs with a custom floating tab bar, modal screens) |
| UI | Reanimated, Gesture Handler, Bottom Sheet, react-native-gifted-charts |
| Localization | i18next, react-i18next, expo-localization, date-fns locales |
| Testing | Jest (jest-expo), in-memory SQLite for database tests, typed test data factories |
| Code quality | ESLint (Expo config, React Hooks, TanStack Query rules) |
| CI | GitHub Actions on every push and pull request |
| Delivery | EAS Build, EAS Update (OTA), app variants for side-by-side installs |

## Architecture

```
UI → Formik → React Query hooks (app/queries) → services (app/services) → Drizzle ORM → SQLite
```

- **Local-first.** There is no backend. SQLite is the source of truth, and React Query handles caching and invalidation on top of the service layer.
- **Feature-based structure.** Code lives in `app/features/<feature>/` with `modules/` for logic and `ui/` for screens. Shared components and helpers live in `app/components/` and `app/modules/`.
- **Logic out of components.** Decisions like recurrence dates, balance history, form initial values and validation live in plain functions in `modules/`, so they can be unit tested without rendering anything.
- **Recurring payments as stored dues.** Each due date is its own row, generated through the end of next month and caught up when the app starts. Changing a schedule keeps missed dues, and an edited amount applies only to dues from today on, so past payments never change.
- **Custom tab bar.** The bottom tabs use a floating pill bar instead of the default one. A sliding indicator animates on the UI thread with Reanimated CSS transitions. One hook gives every tab screen and the add-transaction button the same bottom space above the bar and the system navigation.
- **Typed translations.** Every text is a typed key, so a mistyped key fails type checking. Default category and wallet names stay in English in the database and are translated when read, so switching the language needs no migration and names changed by the user are kept.
- **Build variants.** `APP_VARIANT` gives the Preview build its own package name, so it installs next to the Play Store version with its own database.
- **OTA updates.** JS-only fixes ship through EAS Update, pinned to the app's runtime version so a bundle never reaches incompatible native code. The release process is documented in [RELEASING.md](RELEASING.md).

## Testing

```bash
yarn test      # all tests, in the Europe/Belgrade time zone
yarn test:tz   # time zone sensitive tests again, in America/New_York
```

Tests in two layers:

**Unit tests** cover the logic that is easy to get wrong in a finance app:

- Recurring payment dates: month-end anchoring (Jan 31 → Feb 28 → Mar 31), Feb 29 in leap years, daylight saving changes, end dates, payment counts
- Balance history and chart data, including transactions late in the evening near day boundaries
- Transaction, transfer and upcoming payment forms: initial values and validation
- Number parsing and formatting, currency and date helpers
- Backup import: rejecting backups from a newer app version or with a different migration history
- Translations: every language has the same keys, the same parameters and all the plural forms it needs

**Database tests** run the real services, Drizzle queries and app migrations against an in-memory SQLite database, with no mocked queries. A small adapter puts Node's built-in `node:sqlite` in place of expo-sqlite, so foreign keys, cascades and transactions behave as they do on the device.

Bug fixes start with a failing test that reproduces the bug. The test script pins `TZ` so date tests give the same result on every machine, and tests that must work in any time zone run a second time west of UTC, where a date parsed as UTC falls on the previous day. Details: [Testing in DEVELOPMENT.md](docs/DEVELOPMENT.md#testing).

### Continuous integration

A [GitHub Actions workflow](.github/workflows/ci.yml) runs on every push to `master` and on every pull request, on a fresh Linux machine:

- **Install** with `--frozen-lockfile`, so a `package.json` change without an updated `yarn.lock` fails
- **Typecheck** with `tsc --noEmit`
- **Lint** with ESLint: Expo config (including React Hooks rules) plus TanStack Query rules. Every `@ts-expect-error` is a warning, so suppressed type errors stay visible on the pull request
- **Tests** with `yarn test`
- **Translations:** fails if a language is missing a text, and warns when an English text changed but the same text in other languages didn't
- **Time zone tests** with `yarn test:tz`, in America/New_York
- **Migrations in sync:** regenerates Drizzle migrations and fails if `db/schema.ts` changed without a committed migration, which would otherwise break the database on users' devices after an update

Every check runs even if an earlier one fails. On a pull request the results are posted as comments with the output of each check; for every run they are also in the workflow summary.

## Getting Started

```bash
yarn install
yarn start
```

Commands, build variants, OTA updates and installing on a device: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Author

Built by [@Sofronijev](https://github.com/Sofronijev) · [LinkedIn](https://www.linkedin.com/in/milos-sofronijevic/)
