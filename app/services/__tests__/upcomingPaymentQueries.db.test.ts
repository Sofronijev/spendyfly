import { asc, eq } from "drizzle-orm";
import { addMonths, startOfMonth } from "date-fns";
import { db } from "db";
import { transactions, upcomingPaymentInstances, upcomingPayments } from "db/schema";
import {
  addUpcomingPayment,
  ensureWindow,
  getLinkablePendingInstances,
  getNextMonthInstances,
  getThisMonthInstances,
  hardDeleteUpcomingPayment,
  updateUpcomingPayment,
} from "app/services/upcomingPaymentQueries";
import {
  failWrites,
  insertPaidInstance,
  insertPendingInstance,
  insertTransaction,
  insertUpcomingPayment,
} from "tests/shared/dbSeed";
import { formatIsoDate } from "modules/timeAndDate";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const day = (year: number, month: number, date: number) =>
  formatIsoDate(new Date(year, month - 1, date));

describe("upcoming payment writes", () => {
  useTestDb();

  it("adds no payment when its first due date can't be saved", async () => {
    failWrites(upcomingPaymentInstances, "INSERT");

    await expect(
      addUpcomingPayment({
        name: "Rent",
        categoryId: 3,
        firstDueDate: "2026-12-20T00:00:00+01:00",
      }),
    ).rejects.toThrow();

    expect(db.select().from(upcomingPayments).all()).toEqual([]);
  });

  it("keeps the paying transactions when deleting the payment fails", async () => {
    const paymentId = insertUpcomingPayment();
    const transactionId = insertTransaction();
    insertPaidInstance(paymentId, transactionId);
    failWrites(upcomingPayments, "DELETE");

    await expect(hardDeleteUpcomingPayment(paymentId, true)).rejects.toThrow();

    expect(db.select().from(transactions).all()).toMatchObject([{ id: transactionId }]);
  });
});

describe("updateUpcomingPayment", () => {
  useTestDb();

  // The 1st of the month, `offset` months from now
  const monthStart = (offset: number) => formatIsoDate(startOfMonth(addMonths(new Date(), offset)));

  const instancesOf = (paymentId: number) =>
    db
      .select({ id: upcomingPaymentInstances.id, dueDate: upcomingPaymentInstances.dueDate })
      .from(upcomingPaymentInstances)
      .where(eq(upcomingPaymentInstances.upcomingPaymentId, paymentId))
      .orderBy(asc(upcomingPaymentInstances.dueDate))
      .all();

  it("keeps the due dates when only the name changes", async () => {
    // Paid 4 months ago, missed every month since, next one due next month
    const paymentId = insertUpcomingPayment({
      name: "Rent",
      recurrence: "monthly",
      firstDueDate: monthStart(-4),
    });
    insertPaidInstance(paymentId, insertTransaction(), monthStart(-4));
    for (const offset of [-3, -2, -1, 0, 1]) insertPendingInstance(paymentId, monthStart(offset));
    const before = instancesOf(paymentId);

    await updateUpcomingPayment(paymentId, { name: "Apartment rent" });

    expect(instancesOf(paymentId)).toEqual(before);
    expect(
      db.select().from(upcomingPayments).where(eq(upcomingPayments.id, paymentId)).get(),
    ).toMatchObject({ name: "Apartment rent", staleSince: null });
  });
});

describe("ensureWindow", () => {
  useTestDb();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const addPayment = (values: Parameters<typeof insertUpcomingPayment>[0]) => {
    const paymentId = insertUpcomingPayment(values);
    insertPendingInstance(paymentId, values?.firstDueDate);
    return paymentId;
  };

  const dueDatesOf = (paymentId: number) =>
    db
      .select({ dueDate: upcomingPaymentInstances.dueDate })
      .from(upcomingPaymentInstances)
      .where(eq(upcomingPaymentInstances.upcomingPaymentId, paymentId))
      .orderBy(asc(upcomingPaymentInstances.dueDate))
      .all()
      .map((row) => row.dueDate);

  it("adds next month's instance to a monthly payment due later this month", () => {
    const paymentId = addPayment({ recurrence: "monthly", firstDueDate: day(2026, 12, 20) });

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual([day(2026, 12, 20), day(2027, 1, 20)]);
  });

  it("adds every weekly instance until the end of next month", () => {
    const paymentId = addPayment({ recurrence: "weekly", firstDueDate: day(2026, 12, 3) });

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual([
      day(2026, 12, 3),
      day(2026, 12, 10),
      day(2026, 12, 17),
      day(2026, 12, 24),
      day(2026, 12, 31),
      day(2027, 1, 7),
      day(2027, 1, 14),
      day(2027, 1, 21),
      day(2027, 1, 28),
    ]);
  });

  it("adds daily instances up to the last day of next month", () => {
    const paymentId = addPayment({ recurrence: "daily", firstDueDate: day(2026, 12, 10) });

    ensureWindow(paymentId);

    const dueDates = dueDatesOf(paymentId);
    expect(dueDates).toHaveLength(22 + 31);
    expect(dueDates.at(-1)).toBe(day(2027, 1, 31));
  });

  it("keeps one future instance of a yearly payment", () => {
    const upcoming = addPayment({ recurrence: "yearly", firstDueDate: day(2026, 12, 20) });
    const passed = addPayment({ recurrence: "yearly", firstDueDate: day(2026, 12, 1) });

    ensureWindow(upcoming);
    ensureWindow(passed);

    expect(dueDatesOf(upcoming)).toEqual([day(2026, 12, 20)]);
    expect(dueDatesOf(passed)).toEqual([day(2026, 12, 1), day(2027, 12, 1)]);
  });

  it("adds nothing after the end date", () => {
    const paymentId = addPayment({
      recurrence: "weekly",
      firstDueDate: day(2026, 12, 3),
      endDate: day(2026, 12, 25),
    });

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual([
      day(2026, 12, 3),
      day(2026, 12, 10),
      day(2026, 12, 17),
      day(2026, 12, 24),
    ]);
  });

  it("adds a pending instance after a paid future one", () => {
    const paymentId = insertUpcomingPayment({
      recurrence: "monthly",
      firstDueDate: day(2026, 12, 20),
    });
    insertPaidInstance(paymentId, insertTransaction(), day(2026, 12, 20));

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual([day(2026, 12, 20), day(2027, 1, 20)]);
  });

  it("changes nothing when called again", () => {
    const paymentId = addPayment({ recurrence: "weekly", firstDueDate: day(2026, 12, 3) });
    ensureWindow(paymentId);
    const before = dueDatesOf(paymentId);

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual(before);
  });

  it("marks a payment stale after backfilling three missed months", () => {
    const paymentId = addPayment({ recurrence: "monthly", firstDueDate: day(2026, 6, 20) });

    ensureWindow(paymentId);

    expect(dueDatesOf(paymentId)).toEqual([
      day(2026, 6, 20),
      day(2026, 7, 20),
      day(2026, 8, 20),
      day(2026, 9, 20),
    ]);
    expect(
      db.select().from(upcomingPayments).where(eq(upcomingPayments.id, paymentId)).get()
        ?.staleSince,
    ).not.toBeNull();
  });
});

describe("getLinkablePendingInstances", () => {
  useTestDb();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("offers the missed instances and the next one of a daily payment", async () => {
    const paymentId = insertUpcomingPayment({
      recurrence: "daily",
      firstDueDate: day(2026, 12, 8),
    });
    insertPendingInstance(paymentId, day(2026, 12, 8));
    ensureWindow(paymentId);

    const rows = await getLinkablePendingInstances(3);

    expect(rows.map((row) => row.dueDate)).toEqual([
      day(2026, 12, 8),
      day(2026, 12, 9),
      day(2026, 12, 10),
    ]);
  });

  it("still offers the instance the transaction is linked to", async () => {
    const paymentId = insertUpcomingPayment({
      recurrence: "daily",
      firstDueDate: day(2026, 12, 10),
    });
    insertPendingInstance(paymentId, day(2026, 12, 10));
    ensureWindow(paymentId);
    const linked = db
      .select({ id: upcomingPaymentInstances.id })
      .from(upcomingPaymentInstances)
      .where(eq(upcomingPaymentInstances.dueDate, day(2026, 12, 20)))
      .get();

    const rows = await getLinkablePendingInstances(3, linked?.id);

    expect(rows.map((row) => row.dueDate)).toEqual([day(2026, 12, 10), day(2026, 12, 20)]);
  });
});

describe("Upcoming tab queries", () => {
  useTestDb();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("splits instances into this month and next month at the month boundary", async () => {
    const paymentId = insertUpcomingPayment({
      recurrence: "daily",
      firstDueDate: day(2026, 12, 30),
    });
    insertPendingInstance(paymentId, day(2026, 12, 30));
    ensureWindow(paymentId);
    insertPendingInstance(paymentId, day(2027, 2, 1));

    const thisMonth = await getThisMonthInstances();
    const nextMonth = await getNextMonthInstances();

    expect(thisMonth.map((row) => row.dueDate)).toEqual([day(2026, 12, 30), day(2026, 12, 31)]);
    expect(nextMonth).toHaveLength(31);
    expect(nextMonth[0].dueDate).toBe(day(2027, 1, 1));
    expect(nextMonth.at(-1)?.dueDate).toBe(day(2027, 1, 31));
  });
});
