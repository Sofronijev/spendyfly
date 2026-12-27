# Development

Developer notes for SpendyFly: commands, build variants, OTA updates and installing on a device. For the release checklist see [RELEASING.md](../RELEASING.md).

## Getting Started

```bash
yarn install
yarn start
```

Then open the installed **SpendyFly** debug build on the device. The first time, build it with `yarn android` / `yarn ios`.

## Daily Workflow

| Situation | Run |
|---|---|
| Everyday work (debug build already installed) | `yarn start`, then open **SpendyFly** (not Expo Go) |
| First time, or after adding a native package | `npx expo prebuild --clean -p android`, then `yarn android` |
| Test like a real user (release, no Metro) | `yarn apk` |

- **Don't use Expo Go.** Icons come from `@react-native-vector-icons/*` static fonts, which are bundled into the native build. Expo Go doesn't have them, so icons render blank.
- **If `yarn apk` fails, run `npx expo prebuild --clean -p android` before `yarn android`.** `yarn apk` regenerates `android/` with the Preview package name and switches it back only at the end. If it stops halfway, the debug build would overwrite the Preview app and its data.

## Commands

| Command | What it does |
|---|---|
| `yarn start` | Start Expo dev server (Metro bundler) for the installed debug build. |
| `yarn android` | Build & install a **debug** APK on the connected Android device/emulator. Fast, dev-mode, requires Metro running. |
| `yarn ios` | Build & install a **debug** build on the iOS simulator. |
| `yarn apk` | Build a **release** APK locally and install it side-by-side as a separate app (see [Build Variants](#build-variants)). |
| `yarn apk_eas` | Build a **preview** APK in the cloud via EAS (side-by-side variant, internal distribution). |
| `yarn apk_prod` | Build the **production** Android App Bundle via EAS — this is what goes to the Play Store. |
| `yarn ota_preview` | Publish a JS-only OTA update to the `preview` channel (see [OTA Updates](#ota-updates-eas-update)). |
| `yarn ota_prod` | Publish a JS-only OTA update to the `production` channel (Play Store builds). |
| `yarn ota_rollback` | Roll back the latest OTA update on a branch (interactive). |
| `yarn prebuild` | Regenerate the native `android/` and `ios/` projects from `app.config.js` and Expo plugins. |
| `yarn db:generate` | Generate a Drizzle migration after editing `db/schema.ts`. |
| `yarn db:customMigrate` | Generate an empty custom migration file you can fill in manually. |
| `yarn test` | Run the Jest unit tests once. Always use this (or `yarn test:watch`), not `jest` directly: the script sets `TZ=Europe/Belgrade`, which the date tests need. |
| `yarn test:watch` | Run the Jest unit tests in watch mode. |
| `yarn test:tz` | Run only the `*.tz.test.ts` tests, in `America/New_York` (see [Testing](#testing)). |
| `yarn lint` | Run ESLint on the whole repo, the same rules as CI. |

## Build Variants

The project uses Expo's [app variants](https://docs.expo.dev/build-reference/variants) pattern. The `APP_VARIANT` environment variable selects which variant `app.config.js` produces:

| `APP_VARIANT` | App name | Android package | iOS bundle ID | Triggered by |
|---|---|---|---|---|
| `development` | SpendyFly (Dev) | `com.misurapps.spendyfly.dev` | `com.sofronijev.spendyFly.dev` | (reserved for future dev-client builds) |
| `preview` | SpendyFly (Preview) | `com.misurapps.spendyfly.preview` | `com.sofronijev.spendyFly.preview` | `yarn apk`, `yarn apk_eas` |
| *(unset)* | SpendyFly | `com.misurapps.spendyfly` | `com.sofronijev.spendyFly` | `yarn apk_prod` |

Because each variant has a unique package name, Android treats them as **separate apps** — the Preview build installs alongside the Play Store version with its own icon and its own database.

### Gotchas

- `yarn apk` runs `expo prebuild --clean -p android` first, which **wipes and regenerates the `android/` folder**. Any manual edits inside `android/` not reflected in `app.config.js` or an Expo plugin will be lost. Run `git status` after prebuild to spot unintended changes.
- The Preview build is signed with the **debug keystore**, not your Play Store upload key. Fine for personal testing, but you cannot ship it to the store.
- `cross-env` is required because Windows shells don't honor `VAR=value cmd` inline. It's already in `devDependencies`.
- Switching between variants (e.g. running `yarn apk` after `yarn android`) needs a fresh `prebuild --clean` because the package name is baked into native code at prebuild time. The `apk` script handles this automatically.

## OTA Updates (EAS Update)

Step-by-step release checklist (store + OTA, tagging): [RELEASING.md](../RELEASING.md).

JS/asset-only changes can ship without a store release. An update reaches every installed build with the same **runtime version** (= app `version` in `app.config.js`) on the matching **channel** (set per profile in `eas.json`).

Flow:

1. Bump the code-push label in `package.json` `version` (`1.1.1-cp1` → `1.1.1-cp2` …) — it's shown in About. Leave `app.config.js` `version` as-is (that's the runtime version). When you bump the real version, set both to the plain version (e.g. `1.1.2`). Commit.
2. `yarn ota_preview -m "message"` → test on a Preview APK built with `yarn apk_eas` (local `yarn apk` builds don't have a channel and won't receive updates).
3. `yarn ota_prod -m "1.1.1-cp1: message"` → goes to Play Store builds. Put the label in the message so it's visible on expo.dev too.
4. Open the app, close it, open again — updates download on one launch and apply on the next.

If something breaks: `yarn ota_rollback` and pick the previous update or the embedded one (the JS shipped in the build). Rollback restores code only, not user data in SQLite.

**Bump `version` and make a new store build instead of an OTA** when you add/upgrade a native dependency, upgrade the Expo SDK, or change `app.config.js` plugins/native config. Otherwise older builds with the same version can receive a JS bundle that doesn't match their native code and crash.

Docs: [EAS Update](https://docs.expo.dev/eas-update/introduction/) · [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/) · [Rollbacks](https://docs.expo.dev/eas-update/rollbacks/)

## Installing on Your Phone

1. Plug the phone in via USB, enable USB debugging in Developer Options.
2. Close any running Android emulator (otherwise the build may install there instead).
3. Run `adb devices` to confirm the phone shows up.
4. Run `yarn apk`.

If you have multiple targets attached, add `--device` to the script to get an interactive picker, or pass `--device <serial>`.

## Testing

| Kind | File | Run by |
|---|---|---|
| Unit | `__tests__/*.test.ts` next to the code | `yarn test` |
| Database | `__tests__/*.db.test.ts` | `yarn test` |
| Time zone | `__tests__/*.tz.test.ts` (can also be `*.db.tz.test.ts`) | `yarn test` (Belgrade) and `yarn test:tz` (New York) |

Shared helpers live in `tests/shared/`: typed row factories (`fixtures.ts`), Yup error helper (`validationErrors.ts`) and the test database (`testDb.ts`, `nodeSqliteClient.ts`). CI runs both scripts on every pull request.

### Database tests

```ts
import { db } from "db";
import { wallet } from "db/schema";
import { deleteWallet } from "app/services/walletQueries";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

describe("deleteWallet", () => {
  useTestDb();

  it("removes the wallet", async () => {
    await deleteWallet(2);
    expect(db.select().from(wallet).all()).toHaveLength(1);
  });
});
```

- `useTestDb()` gives every test a fresh in-memory database with all migrations applied, so the seed data is there: user 1, wallets 1 "Personal" and 2 "Savings", the default categories and types.
- The `jest.mock` line has to be in the test file itself: Jest hoists it above the imports.
- Call the real services. For setup and assertions, query with Drizzle's sync API (`.all()`, `.get()`, `.run()`).

How it works: `nodeSqliteClient.ts` implements the part of expo-sqlite's `SQLiteDatabase` that Drizzle's expo driver calls (`prepareSync`, `executeSync`, `execSync`, ...) on Node's built-in `node:sqlite`. The real `db/index.ts` and the real driver run on top of it, so transactions, foreign keys and cascades behave like on the device. The adapter matches expo-sqlite where they differ: foreign keys are turned on by `PRAGMA`, double-quoted strings are accepted (the seed migrations use them), and errors and rows are copied into Jest's sandbox so `instanceof Error` works in app code.

Limits:

- Node's SQLite is not the exact version expo-sqlite bundles (3.54 on Node 24 vs 3.53 in expo-sqlite at the time of writing). Use `ORDER BY` whenever row order matters, don't use SQL features newer than expo-sqlite's version, and confirm on the device that a bug a database test shows is real.
- Only the sync API Drizzle uses is implemented. Backup and restore code that calls the async expo-sqlite API (`execAsync`, `serializeAsync`, ...) can't run on it and fails with "is not a function".
- Needs Node 24, the same version CI uses.

### Time zone tests

`yarn test` pins `TZ=Europe/Belgrade`, and many tests use Belgrade offsets (`+01:00`) in their data on purpose, so the whole suite can't run in another zone. Code that has to work in any zone (parsing months, day boundaries) gets its tests in a `*.tz.test.ts` file: `yarn test` runs it in Belgrade and `yarn test:tz` runs it again in New York, west of UTC, where a date parsed as UTC falls on the previous day. Build expected values with local date functions there, never with a hard-coded offset.

Setting `process.env.TZ` inside a test doesn't change the zone in Jest, which is why this is a separate script.

## Translations

Texts live in `app/i18n/locales/`, one file per language, grouped by feature. English (`en.ts`) is the source: its keys give `t()` its types.

**Add or change a text**

1. Edit it in `en.ts` and in every other language file. Use `{{param}}` for dynamic text and `_one` / `_few` / `_many` / `_other` key endings for plurals, chosen by `count`.
2. In a component use `t` from `useTranslation()`, elsewhere import `t` from `app/i18n`.
3. Run `yarn test`: it fails if a language is missing a key, a parameter or a plural form, or if the two Serbian scripts differ.

On a pull request CI also compares the texts with the target branch and warns when an English text changed but the same text in another language didn't. It's only a warning, because a typo fix in English needs no translation. To check locally: `node scripts/check-translations.mjs master` (or any other base branch).

**Add a language**

1. Add `app/i18n/locales/<code>.ts` with the same keys as `en.ts`.
2. Register it in `app/i18n/languages.ts` with its name, texts and `date-fns` locale. The language list in settings reads from there.
3. Add its month names to `app/i18n/__tests__/dateLocale.test.ts`.

**Default names.** The seeded wallets, categories and types keep their English names in the database. `app/modules/seedNames.ts` translates them when they are read and maps an untouched name back when it is saved, so a name changed by the user is never translated.

The language is chosen at startup: the one saved in settings, then the phone's language, then English. Changing it in settings restarts the app.

## Architecture

See [CLAUDE.md](../CLAUDE.md) for details on data flow, state management, database schema, navigation, and conventions.
