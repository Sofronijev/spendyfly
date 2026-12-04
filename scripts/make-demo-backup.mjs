// Generates a fake SpendyFly JSON backup for screenshots / demos.
// Usage: node scripts/make-demo-backup.mjs [outFile]   (then Settings → Import)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = process.argv[2] ?? join(root, "dist", "spendyfly-demo.json");

// Seed rows come from the migrations so ids/icons always match the app.
const sqlTuples = (file) =>
  [...readFileSync(join(root, "drizzle", file), "utf8").matchAll(/^\((.+)\),?;?\s*$/gm)].map((m) =>
    [...m[1].matchAll(/'((?:[^']|'')*)'|(NULL)|(-?\d+(?:\.\d+)?)/g)].map(([, s, n, num]) =>
      s !== undefined ? s.replace(/''/g, "'") : n ? null : Number(num),
    ),
  );

const categories = sqlTuples("0003_initial_categories.sql").map(
  ([id, name, type, iconFamily, iconName, iconColor, transactionType, sortOrder]) => ({
    id, name, type, iconFamily, iconName, iconColor, transactionType, sortOrder,
  }),
);
const types = sqlTuples("0004_initial_types.sql").map(
  ([id, name, type, categoryId, transactionType, sortOrder]) => ({
    id, name, type, categoryId, transactionType, sortOrder,
  }),
);

// Same shape as date-fns formatISO (local time + offset), which the app compares as strings.
const pad = (n) => String(Math.abs(n)).padStart(2, "0");
const iso = (d) => {
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? "+" : "-";
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` +
    `${sign}${pad(Math.trunc(off / 60))}:${pad(off % 60)}`
  );
};
const at = (y, m, day, h = 12, min = 0) => new Date(y, m, day, h, min);

let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (min, max) => Math.round((min + rand() * (max - min)) * 100) / 100;
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

const PERSONAL = 1;
const SAVINGS = 2;
const now = new Date();
const start = new Date(now.getFullYear(), now.getMonth() - 3, 1);

const wallet = [
  { walletId: PERSONAL, userId: 1, startingBalance: 850, walletName: "Personal", currencyCode: "EUR", currencySymbol: "€", color: "#3EB489", createdAt: iso(start) },
  { walletId: SAVINGS, userId: 1, startingBalance: 2500, walletName: "Savings", currencyCode: "EUR", currencySymbol: "€", color: "#1E90FF", createdAt: iso(start) },
];

const transactions = [];
const transfer = [];
const add = (date, amount, categoryId, type_id, description, wallet_id = PERSONAL, transfer_id = null) => {
  if (date > now) return null;
  const id = transactions.length + 1;
  transactions.push({ id, amount, description, date: iso(date), user_id: 1, type_id, categoryId, wallet_id, transfer_id });
  return id;
};

for (let m = 0; m <= 3; m++) {
  const y = start.getFullYear();
  const mo = start.getMonth() + m;
  const daysInMonth = new Date(y, mo + 1, 0).getDate();

  add(at(y, mo, 1, 9), 2400, 1, 1, "Salary");
  add(at(y, mo, 3, 10), -750, 3, 10, "Rent");
  add(at(y, mo, 8, 18), -between(45, 75), 4, 15, "Electricity bill");
  add(at(y, mo, 15, 9), -29.99, 4, 20, "Home internet");
  add(at(y, mo, 18, 9), -19.99, 4, 18, "Mobile plan");
  add(at(y, mo, 20, 8), -12.99, 11, 69, "Streaming");
  add(at(y, mo, 2, 19), -35, 11, 67, "Gym membership");

  for (let d = 2; d <= daysInMonth; d += 5 + Math.floor(rand() * 3)) {
    add(at(y, mo, d, 17, 30), -between(28, 95), 5, 24, pick(["Supermarket", "Weekly groceries", "Farmers market", ""]));
  }
  for (let i = 0; i < 4; i++) {
    add(at(y, mo, 4 + Math.floor(rand() * 24), 20), -between(12, 48), 5, pick([25, 27, 23]), pick(["Pizza night", "Lunch with friends", "Sushi", "Burger place"]));
  }
  for (let i = 0; i < 2; i++) {
    add(at(y, mo, 6 + i * 12, 8, 15), -between(40, 65), 6, 30, "Fuel");
  }
  add(at(y, mo, 12, 13), -between(8, 25), 7, 39, "Pharmacy");
  add(at(y, mo, 22, 16), -between(15, 80), pick([8, 11]), pick([43, 46, 65, 61, 70]), pick(["New shoes", "Haircut", "Book", "Cinema", "Concert tickets"]));
  if (m === 1) add(at(y, mo, 14, 11), 85, 1, 4, "Online order refund");
  if (m === 2) add(at(y, mo, 26, 15), -320, 11, 60, "Weekend trip");

  const tDate = at(y, mo, 2, 10);
  if (tDate <= now) {
    const transferId = transfer.length + 1;
    const fromId = add(tDate, -300, 12, 6, "Transfer to Savings", PERSONAL, transferId);
    const toId = add(tDate, 300, 12, 7, "Transfer from Personal", SAVINGS, transferId);
    transfer.push({ id: transferId, date: iso(tDate), userId: 1, fromWalletId: PERSONAL, toWalletId: SAVINGS, fromTransactionId: fromId, toTransactionId: toId });
  }
}

const nextDay = (day) => {
  const d = at(now.getFullYear(), now.getMonth(), day, 0);
  if (d < at(now.getFullYear(), now.getMonth(), now.getDate(), 0)) d.setMonth(d.getMonth() + 1);
  return d;
};
const upcoming = [
  { name: "Rent", amount: 750, categoryId: 3, typeId: 10, recurrence: "monthly", due: nextDay(3) },
  { name: "Internet", amount: 29.99, categoryId: 4, typeId: 20, recurrence: "monthly", due: nextDay(15) },
  { name: "Streaming", amount: 12.99, categoryId: 11, typeId: 69, recurrence: "monthly", due: nextDay(20) },
  { name: "Gym", amount: 35, categoryId: 11, typeId: 67, recurrence: "monthly", due: nextDay(2) },
  { name: "Car insurance", amount: 420, categoryId: 6, typeId: 28, recurrence: "yearly", due: at(now.getFullYear(), now.getMonth() + 2, 10, 0) },
];

const upcomingPayments = upcoming.map((p, i) => ({
  id: i + 1, name: p.name, description: null, amount: p.amount, categoryId: p.categoryId, typeId: p.typeId,
  currencyCode: "EUR", currencySymbol: "€", userId: 1, firstDueDate: iso(p.due), endDate: null,
  recurrence: p.recurrence, customIntervalValue: null, customIntervalUnit: null, isActive: true,
  staleSince: null, createdAt: iso(start),
}));
const upcomingPaymentInstances = upcoming.map((p, i) => ({
  id: i + 1, upcomingPaymentId: i + 1, dueDate: iso(p.due), expectedAmount: p.amount,
  status: "pending", paidAt: null, canceledAt: null,
}));

const backup = {
  exportDate: iso(now),
  // Empty list passes validateImportedDatabase on any app version.
  migrations: [],
  data: {
    users: [{ id: 1, selectedWalletId: PERSONAL, primaryWalletId: PERSONAL }],
    categories,
    types,
    wallet,
    transactions,
    transfer,
    upcomingPayments,
    upcomingPaymentInstances,
    upcomingPaymentContributions: [],
  },
};

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(backup, null, 2));
console.log(`${outFile}: ${categories.length} categories, ${types.length} types, ${transactions.length} transactions, ${transfer.length} transfers, ${upcomingPayments.length} upcoming`);
