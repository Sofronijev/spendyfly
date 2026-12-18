// Usage: yarn sc <name>. Saves docs/screenshots/<name>.jpg at 540px width.
// jimp-compact comes with expo (via @expo/image-utils), it's not a direct dependency.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const Jimp = createRequire(import.meta.url)("jimp-compact");

const name = process.argv[2];
if (!name) {
  console.error("Usage: yarn sc <name>");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "docs", "screenshots", `${name.replace(/\.jpe?g$/i, "")}.jpg`);

const png = execFileSync("adb", ["exec-out", "screencap", "-p"], { maxBuffer: 64 * 1024 * 1024 });
const image = await Jimp.read(png);
await image.resize(540, Jimp.AUTO).quality(85).writeAsync(out);
console.log(`Saved: ${out}`);
