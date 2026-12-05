// Saves the release APK to dist/ before `yarn apk` wipes android/ with prebuild --clean.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "android", "app", "build", "outputs", "apk", "release", "app-release.apk");
const to = join(root, "dist", "SpendyFly-preview.apk");

mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log(`APK saved: ${to}`);
