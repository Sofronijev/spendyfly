---
paths:
  - "app.config.js"
  - "eas.json"
  - "babel.config.js"
  - "metro.config.js"
  - "scripts/**"
  - "android/**"
  - "ios/**"
---

# Build and config

## Build Variants

Project uses Expo's [APP_VARIANT pattern](https://docs.expo.dev/build-reference/variants). Defined in `app.config.js`:

| `APP_VARIANT` | Name | Android package | iOS bundle ID | Used by |
|---|---|---|---|---|
| `development` | SpendyFly (Dev) | `com.misurapps.spendyfly.dev` | `com.sofronijev.spendyFly.dev` | reserved |
| `preview` | SpendyFly (Preview) | `com.misurapps.spendyfly.preview` | `com.sofronijev.spendyFly.preview` | `yarn apk`, `yarn apk_eas` |
| *(unset)* | SpendyFly | `com.misurapps.spendyfly` | `com.sofronijev.spendyFly` | `yarn apk_prod` |

Unique package names let Preview install alongside the Play Store version. `yarn apk` runs `prebuild --clean -p android` first because package name is baked into native code at prebuild time — this regenerates `android/` and wipes any manual edits there. After a successful install it copies the APK to `dist/SpendyFly-preview.apk` (`scripts/copy-apk.mjs`), then runs `prebuild --clean -p android` again without `APP_VARIANT`, so `android/` is back on the default package for `yarn android`. EAS `preview` profile sets `APP_VARIANT=preview` via `eas.json` env.

`cross-env` is required (in devDeps) so the env var works on Windows shells.

## Other

- EAS builds auto-increment version numbers (configured in `eas.json`)
- `.sql` files are inlined at build time via `babel-plugin-inline-import`
- `react-native-reanimated` plugin must remain **last** in babel plugins
- Path aliases are configured in both `tsconfig.json` and `babel.config.js`: change them in both
