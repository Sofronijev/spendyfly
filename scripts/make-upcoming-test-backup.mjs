// Generates a SpendyFly JSON backup with upcoming payments that cover the detail screen,
// Upcoming tab and payment linking cases (estimates, skipped, finished schedules, missed weekly).
// Usage: node scripts/make-upcoming-test-backup.mjs [outFile]   (pushes it to the connected device's Downloads)
import { join } from "node:path";
import { at, categories, iso, root, types, writeBackup } from "./backup-helpers.mjs";

const outFile = process.argv[2] ?? join(root, "dist", "spendyfly-upcoming-test.json");

const WALLET = 1;
const now = new Date();
const today = at(now.getFullYear(), now.getMonth(), now.getDate(), 0);
const start = at(now.getFullYear(), now.getMonth() - 8, 1, 0);

// Next monthly due date a few days ahead, on a day every month has, so past dates stay on schedule.
const nextMonthly = at(today.getFullYear(), today.getMonth(), today.getDate() + 4, 0);
if (nextMonthly.getDate() > 28) nextMonthly.setMonth(nextMonthly.getMonth() + 1, 1);
const month = (offset) =>
  at(nextMonthly.getFullYear(), nextMonthly.getMonth() + offset, nextMonthly.getDate(), 0);
const week = (offset) => at(today.getFullYear(), today.getMonth(), today.getDate() + offset * 7, 0);

const transactions = [];
const upcomingPayments = [];
const upcomingPaymentInstances = [];
const upcomingPaymentContributions = [];

const addPayment = ({ name, amount = null, categoryId, typeId, recurrence = "monthly", firstDueDate, endDate = null }) => {
  const id = upcomingPayments.length + 1;
  upcomingPayments.push({
    id, name, description: null, amount, categoryId, typeId, currencyCode: "EUR", currencySymbol: "€",
    userId: 1, firstDueDate: iso(firstDueDate), endDate: endDate && iso(endDate), recurrence,
    customIntervalValue: null, customIntervalUnit: null, isActive: true, staleSince: null,
    createdAt: iso(start),
  });
  return { id, amount, categoryId, typeId, name };
};

const addInstance = (payment, dueDate, status, extra = {}) => {
  const id = upcomingPaymentInstances.length + 1;
  upcomingPaymentInstances.push({
    id, upcomingPaymentId: payment.id, dueDate: iso(dueDate), expectedAmount: payment.amount,
    status, paidAt: null, canceledAt: null, ...extra,
  });
  return id;
};

// Paid the day after it was due, with a linked transaction, the way paying from the app records it.
const paid = (payment, dueDate, amount = payment.amount) => {
  const date = new Date(dueDate);
  date.setDate(date.getDate() + 1);
  date.setHours(18);
  const transactionId = transactions.length + 1;
  transactions.push({
    id: transactionId, amount: -amount, description: payment.name, date: iso(date), user_id: 1,
    type_id: payment.typeId, categoryId: payment.categoryId, wallet_id: WALLET, transfer_id: null,
  });
  const instanceId = addInstance(payment, dueDate, "paid", { paidAt: iso(date) });
  upcomingPaymentContributions.push({
    id: upcomingPaymentContributions.length + 1, instanceId, transactionId, createdAt: iso(date),
  });
};
const pending = (payment, dueDate) => addInstance(payment, dueDate, "pending");
const skipped = (payment, dueDate) => addInstance(payment, dueDate, "canceled", { canceledAt: iso(dueDate) });
const paidElsewhere = (payment, dueDate) => addInstance(payment, dueDate, "paidOther", { paidAt: iso(dueDate) });

// Variable, 5 paid + 1 skipped: estimate from the last 3 bills, history over 3, empty skipped amount.
const electricity = addPayment({ name: "Electricity", categoryId: 4, typeId: 15, firstDueDate: month(-6) });
paid(electricity, month(-6), 52.4);
paid(electricity, month(-5), 61.8);
skipped(electricity, month(-4));
paid(electricity, month(-3), 48.3);
paid(electricity, month(-2), 70.1);
paid(electricity, month(-1), 58.9);
pending(electricity, month(0));

// Variable, one paid bill: "Estimated from last bill".
const water = addPayment({ name: "Water", categoryId: 4, typeId: 17, firstDueDate: month(-1) });
paid(water, month(-1), 23.5);
pending(water, month(0));

// Variable, nothing paid yet: "Varies".
const heating = addPayment({ name: "Heating", categoryId: 4, typeId: 21, firstDueDate: month(0) });
pending(heating, month(0));

// Fixed, long history with a skipped month and one paid elsewhere: total paid includes it.
const rent = addPayment({ name: "Rent", amount: 750, categoryId: 3, typeId: 10, firstDueDate: month(-5) });
paid(rent, month(-5));
paidElsewhere(rent, month(-4));
skipped(rent, month(-3));
paid(rent, month(-2));
paid(rent, month(-1));
pending(rent, month(0));

// Weekly with two missed: a grouped header in the link list (Lifestyle), missed badges.
const cleaning = addPayment({ name: "Cleaning", amount: 25, categoryId: 8, typeId: 45, recurrence: "weekly", firstDueDate: week(-3) });
paid(cleaning, week(-3));
pending(cleaning, week(-2));
pending(cleaning, week(-1));
pending(cleaning, week(0));

// Monthly in the same category: a plain row in the link list, no header.
const barber = addPayment({ name: "Barber", amount: 20, categoryId: 8, typeId: 46, firstDueDate: month(0) });
pending(barber, month(0));

// Ended last month, all paid: "All paid off!".
const phoneEnd = month(-1);
phoneEnd.setDate(phoneEnd.getDate() + 5);
const phone = addPayment({ name: "Phone installments", amount: 45, categoryId: 10, typeId: 55, firstDueDate: month(-4), endDate: phoneEnd });
[-4, -3, -2, -1].forEach((offset) => paid(phone, month(offset)));

// One-off, already paid: also "All paid off!".
const registration = addPayment({ name: "Car registration", amount: 180, categoryId: 6, typeId: 34, recurrence: "none", firstDueDate: month(-2) });
paid(registration, month(-2));

// One-off, only skipped: neutral "Schedule ended", no celebration.
const parking = addPayment({ name: "Parking permit", amount: 60, categoryId: 6, typeId: 35, recurrence: "none", firstDueDate: month(-1) });
skipped(parking, month(-1));

const wallet = [
  { walletId: WALLET, userId: 1, startingBalance: 3000, walletName: "Personal", currencyCode: "EUR", currencySymbol: "€", color: "#3EB489", createdAt: iso(start) },
];

const backup = {
  exportDate: iso(now),
  // Empty list passes validateImportedDatabase on any app version.
  migrations: [],
  data: {
    users: [{ id: 1, selectedWalletId: WALLET, primaryWalletId: WALLET }],
    categories,
    types,
    wallet,
    transactions,
    transfer: [],
    upcomingPayments,
    upcomingPaymentInstances,
    upcomingPaymentContributions,
  },
};

writeBackup(
  outFile,
  backup,
  `${upcomingPayments.length} upcoming, ${upcomingPaymentInstances.length} instances, ${transactions.length} transactions`,
);
