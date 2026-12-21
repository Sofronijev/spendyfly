// Shared by the make-*-backup scripts.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Seed rows come from the migrations so ids/icons always match the app.
const sqlTuples = (file) =>
  [...readFileSync(join(root, "drizzle", file), "utf8").matchAll(/^\((.+)\),?;?\s*$/gm)].map((m) =>
    [...m[1].matchAll(/'((?:[^']|'')*)'|(NULL)|(-?\d+(?:\.\d+)?)/g)].map(([, s, n, num]) =>
      s !== undefined ? s.replace(/''/g, "'") : n ? null : Number(num),
    ),
  );

export const categories = sqlTuples("0003_initial_categories.sql").map(
  ([id, name, type, iconFamily, iconName, iconColor, transactionType, sortOrder]) => ({
    id, name, type, iconFamily, iconName, iconColor, transactionType, sortOrder,
  }),
);
export const types = sqlTuples("0004_initial_types.sql").map(
  ([id, name, type, categoryId, transactionType, sortOrder]) => ({
    id, name, type, categoryId, transactionType, sortOrder,
  }),
);

// Same shape as date-fns formatISO (local time + offset), which the app compares as strings.
const pad = (n) => String(Math.abs(n)).padStart(2, "0");
export const iso = (d) => {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${pad(Math.trunc(off / 60))}:${pad(off % 60)}`
  );
};
export const at = (y, m, day, h = 12, min = 0) => new Date(y, m, day, h, min);

// Writes the backup and copies it to the device's Downloads, ready for Settings → Backup → Load Backup.
export const writeBackup = (outFile, backup, summary) => {
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(backup, null, 2));
  console.log(`${outFile}: ${summary}`);

  const devicePath = `/sdcard/Download/${basename(outFile)}`;
  try {
    execFileSync("adb", ["push", outFile, devicePath], { stdio: "pipe" });
    console.log(`Pushed to ${devicePath}`);
  } catch (error) {
    const reason = error.stderr?.toString().trim() || error.message;
    console.log(`Not pushed to a device (${reason}). Run: adb -e push "${outFile}" ${devicePath}`);
  }
};
