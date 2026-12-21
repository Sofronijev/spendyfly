import { asc, eq } from "drizzle-orm";
import { addMonths, startOfMonth } from "date-fns";
import { db, UpcomingPaymentInstance } from "db";
import {
  transactions,
  upcomingPaymentInstances,
  upcomingPayments,
  wallet,
} from "db/schema";
import {
  addUpcomingPayment,
  ensureWindow,
  getAllUpcomingPayments,
  getLaterInstances,
  getLinkablePendingInstances,
  getNextMonthInstances,
  getThisMonthInstances,
  getUpcomingPaymentById,
  hardDeleteUpcomingPayment,
  markInstancePaidOther,
  recomputeInstanceStatus,
  restoreUpcomingPaymentInstance,
  updateUpcomingPayment,
} from "app/services/upcomingPaymentQueries";
import {
  failWrites,
  insertPaidInstance,
  insertPendingInstance,
  insertTransaction,
  insertUpcomingPayment,
  instanceStatus,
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

  const insertInstance = (
    paymentId: number,
    dueDate: string,
    values: Partial<Pick<UpcomingPaymentInstance, "status" | "expectedAmount">> = {},
  ) =>
    db
      .insert(upcomingPaymentInstances)
      .values({ upcomingPaymentId: paymentId, dueDate, expectedAmount: 1000, ...values })
      .run();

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

  describe("amount change", () => {
    beforeEach(() => {
      jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const amountsOf = (paymentId: number) =>
      db
        .select({
          dueDate: upcomingPaymentInstances.dueDate,
          expectedAmount: upcomingPaymentInstances.expectedAmount,
        })
        .from(upcomingPaymentInstances)
        .where(eq(upcomingPaymentInstances.upcomingPaymentId, paymentId))
        .orderBy(asc(upcomingPaymentInstances.dueDate))
        .all();

    const addRentWithHistory = () => {
      const paymentId = insertUpcomingPayment({
        recurrence: "monthly",
        amount: 1000,
        firstDueDate: day(2026, 9, 10),
      });
      insertInstance(paymentId, day(2026, 9, 10), { status: "paid" });
      insertInstance(paymentId, day(2026, 10, 10), { status: "canceled" });
      insertInstance(paymentId, day(2026, 11, 10));
      insertInstance(paymentId, day(2026, 12, 10));
      insertInstance(paymentId, day(2027, 1, 10));
      return paymentId;
    };

    it("sets a new amount on pending instances from today on", async () => {
      const paymentId = addRentWithHistory();

      await updateUpcomingPayment(paymentId, { amount: 1200 });

      expect(amountsOf(paymentId)).toEqual([
        { dueDate: day(2026, 9, 10), expectedAmount: 1000 },
        { dueDate: day(2026, 10, 10), expectedAmount: 1000 },
        { dueDate: day(2026, 11, 10), expectedAmount: 1000 },
        { dueDate: day(2026, 12, 10), expectedAmount: 1200 },
        { dueDate: day(2027, 1, 10), expectedAmount: 1200 },
      ]);
    });

    it("clears the amount of pending instances from today on when it becomes variable", async () => {
      const paymentId = addRentWithHistory();

      await updateUpcomingPayment(paymentId, { amount: null });

      expect(amountsOf(paymentId).map((row) => row.expectedAmount)).toEqual([
        1000, 1000, 1000, null, null,
      ]);
    });

    it("keeps instance amounts when the amount doesn't change", async () => {
      const paymentId = insertUpcomingPayment({
        recurrence: "monthly",
        amount: 1000,
        firstDueDate: day(2026, 12, 20),
      });
      insertInstance(paymentId, day(2026, 12, 20), { expectedAmount: 900 });

      await updateUpcomingPayment(paymentId, { name: "Gym", amount: 1000 });

      expect(amountsOf(paymentId)[0].expectedAmount).toBe(900);
    });
  });

  describe("schedule change", () => {
    beforeEach(() => {
      jest.useFakeTimers({ now: new Date(2026, 11, 4, 12) });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const scheduleOf = (paymentId: number) =>
      db
        .select({ dueDate: upcomingPaymentInstances.dueDate, status: upcomingPaymentInstances.status })
        .from(upcomingPaymentInstances)
        .where(eq(upcomingPaymentInstances.upcomingPaymentId, paymentId))
        .orderBy(asc(upcomingPaymentInstances.dueDate))
        .all();

    it("keeps past dues and follows the new schedule from today", async () => {
      // Monday Jan 12 start; the next Monday on or after today (Fri Dec 4) is Dec 7
      const paymentId = insertUpcomingPayment({
        recurrence: "monthly",
        firstDueDate: day(2026, 1, 12),
      });
      insertInstance(paymentId, day(2026, 9, 12), { status: "paid" });
      insertInstance(paymentId, day(2026, 10, 12));
      insertInstance(paymentId, day(2026, 11, 12));
      insertInstance(paymentId, day(2026, 12, 12));
      insertInstance(paymentId, day(2027, 1, 12));

      await updateUpcomingPayment(paymentId, { recurrence: "weekly" });

      expect(scheduleOf(paymentId)).toEqual([
        { dueDate: day(2026, 9, 12), status: "paid" },
        { dueDate: day(2026, 10, 12), status: "pending" },
        { dueDate: day(2026, 11, 12), status: "pending" },
        ...[
          day(2026, 12, 7),
          day(2026, 12, 14),
          day(2026, 12, 21),
          day(2026, 12, 28),
          day(2027, 1, 4),
          day(2027, 1, 11),
          day(2027, 1, 18),
          day(2027, 1, 25),
        ].map((dueDate) => ({ dueDate, status: "pending" })),
      ]);
      expect(
        db.select().from(upcomingPayments).where(eq(upcomingPayments.id, paymentId)).get()
          ?.staleSince,
      ).toBeNull();
    });

    it("fills the new schedule without a gap before an instance paid ahead", async () => {
      const paymentId = insertUpcomingPayment({
        recurrence: "monthly",
        firstDueDate: day(2026, 1, 12),
      });
      insertInstance(paymentId, day(2026, 11, 12), { status: "paid" });
      insertInstance(paymentId, day(2026, 12, 12), { status: "paid" });
      insertInstance(paymentId, day(2027, 1, 12));

      await updateUpcomingPayment(paymentId, { recurrence: "weekly" });

      expect(scheduleOf(paymentId)).toEqual([
        { dueDate: day(2026, 11, 12), status: "paid" },
        { dueDate: day(2026, 12, 7), status: "pending" },
        { dueDate: day(2026, 12, 12), status: "paid" },
        ...[
          day(2026, 12, 14),
          day(2026, 12, 21),
          day(2026, 12, 28),
          day(2027, 1, 4),
          day(2027, 1, 11),
          day(2027, 1, 18),
          day(2027, 1, 25),
        ].map((dueDate) => ({ dueDate, status: "pending" })),
      ]);
    });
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

describe("variable amount estimates", () => {
  useTestDb();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const addVariableWithTwoPaid = () => {
    const paymentId = insertUpcomingPayment({ recurrence: "monthly", firstDueDate: day(2026, 10, 15) });
    insertPaidInstance(paymentId, insertTransaction({ amount: -100 }), day(2026, 10, 15));
    insertPaidInstance(paymentId, insertTransaction({ amount: -50 }), day(2026, 11, 15));
    insertPendingInstance(paymentId, day(2026, 12, 15));
    return paymentId;
  };

  it("gives the detail screen the estimate and how many bills it comes from", async () => {
    const paymentId = addVariableWithTwoPaid();

    const payment = await getUpcomingPaymentById(paymentId);

    expect(payment).toMatchObject({ estimatedAmount: 75, estimateSampleCount: 2 });
  });

  it("gives no estimate for a payment with a set amount", async () => {
    const paymentId = insertUpcomingPayment({ amount: 30 });
    insertPaidInstance(paymentId, insertTransaction({ amount: -100 }));

    const payment = await getUpcomingPaymentById(paymentId);

    expect(payment).toMatchObject({ estimatedAmount: null, estimateSampleCount: 0 });
  });

  it("estimates only from bills paid in the payment's currency", async () => {
    db.update(wallet).set({ currencyCode: "EUR" }).where(eq(wallet.walletId, 1)).run();
    db.update(wallet).set({ currencyCode: "RSD" }).where(eq(wallet.walletId, 2)).run();
    const paymentId = insertUpcomingPayment({ currencyCode: "EUR", firstDueDate: day(2026, 10, 15) });
    insertPaidInstance(paymentId, insertTransaction({ amount: -60 }), day(2026, 10, 15));
    insertPaidInstance(paymentId, insertTransaction({ amount: -7000, wallet_id: 2 }), day(2026, 11, 15));

    const payment = await getUpcomingPaymentById(paymentId);

    expect(payment).toMatchObject({ estimatedAmount: 60, estimateSampleCount: 1 });
  });

  it("estimates from any wallet for a payment without a currency", async () => {
    db.update(wallet).set({ currencyCode: "RSD" }).where(eq(wallet.walletId, 2)).run();
    const paymentId = insertUpcomingPayment({ firstDueDate: day(2026, 10, 15) });
    insertPaidInstance(paymentId, insertTransaction({ amount: -60 }), day(2026, 10, 15));
    insertPaidInstance(paymentId, insertTransaction({ amount: -40, wallet_id: 2 }), day(2026, 11, 15));

    const payment = await getUpcomingPaymentById(paymentId);

    expect(payment).toMatchObject({ estimatedAmount: 50, estimateSampleCount: 2 });
  });

  it("estimates the linkable instances without a set amount", async () => {
    addVariableWithTwoPaid();

    const rows = await getLinkablePendingInstances(3);

    expect(rows.map((row) => row.estimatedAmount)).toEqual([75]);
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

  it("lists later only the first instance of payments with nothing due this month or next", async () => {
    const yearly = insertUpcomingPayment({ recurrence: "yearly", firstDueDate: day(2027, 6, 5) });
    insertPendingInstance(yearly, day(2027, 6, 5));
    const quarterly = insertUpcomingPayment({
      recurrence: "custom",
      customIntervalValue: 3,
      customIntervalUnit: "month",
      firstDueDate: day(2027, 3, 1),
    });
    insertPendingInstance(quarterly, day(2027, 3, 1));
    insertPendingInstance(quarterly, day(2027, 6, 1));
    const monthly = insertUpcomingPayment({ recurrence: "monthly", firstDueDate: day(2026, 12, 20) });
    insertPendingInstance(monthly, day(2026, 12, 20));
    insertPendingInstance(monthly, day(2027, 2, 20));

    const rows = await getLaterInstances();

    expect(rows.map((row) => [row.upcomingPaymentId, row.dueDate])).toEqual([
      [quarterly, day(2027, 3, 1)],
      [yearly, day(2027, 6, 5)],
    ]);
  });
});

describe("paid outside the app", () => {
  useTestDb();

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const instanceOf = (instanceId: number) =>
    db
      .select({ status: upcomingPaymentInstances.status, paidAt: upcomingPaymentInstances.paidAt })
      .from(upcomingPaymentInstances)
      .where(eq(upcomingPaymentInstances.id, instanceId))
      .get();

  const addMonthlyPayment = (values: Parameters<typeof insertUpcomingPayment>[0] = {}) => {
    const paymentId = insertUpcomingPayment({
      recurrence: "monthly",
      firstDueDate: day(2026, 12, 20),
      ...values,
    });
    return { paymentId, instanceId: insertPendingInstance(paymentId, day(2026, 12, 20)) };
  };

  it("marks the instance paid without a transaction and adds the next one", async () => {
    const { paymentId, instanceId } = addMonthlyPayment();

    await markInstancePaidOther(instanceId);

    expect(instanceOf(instanceId)).toEqual({ status: "paidOther", paidAt: expect.any(String) });
    expect(
      db
        .select({ dueDate: upcomingPaymentInstances.dueDate })
        .from(upcomingPaymentInstances)
        .where(eq(upcomingPaymentInstances.upcomingPaymentId, paymentId))
        .orderBy(asc(upcomingPaymentInstances.dueDate))
        .all(),
    ).toEqual([{ dueDate: day(2026, 12, 20) }, { dueDate: day(2027, 1, 20) }]);
    expect(db.select().from(transactions).all()).toEqual([]);
  });

  it("clears the stale flag of the payment", async () => {
    const { paymentId, instanceId } = addMonthlyPayment({ staleSince: "2026-12-01T00:00:00.000Z" });

    await markInstancePaidOther(instanceId);

    expect(
      db.select().from(upcomingPayments).where(eq(upcomingPayments.id, paymentId)).get()
        ?.staleSince,
    ).toBeNull();
  });

  it("changes only a pending instance", async () => {
    const paymentId = insertUpcomingPayment();
    const paidId = insertPaidInstance(paymentId, insertTransaction());

    await markInstancePaidOther(paidId);

    expect(instanceStatus(paidId)).toBe("paid");
  });

  it("stays paid when its status is recomputed", async () => {
    const { instanceId } = addMonthlyPayment();
    await markInstancePaidOther(instanceId);

    recomputeInstanceStatus(instanceId, db);

    expect(instanceStatus(instanceId)).toBe("paidOther");
  });

  it("goes back to pending on restore", async () => {
    const { instanceId } = addMonthlyPayment();
    await markInstancePaidOther(instanceId);

    await restoreUpcomingPaymentInstance(instanceId);

    expect(instanceOf(instanceId)).toEqual({ status: "pending", paidAt: null });
  });

  it("restore leaves an instance paid by a transaction as it is", async () => {
    const paymentId = insertUpcomingPayment();
    const paidId = insertPaidInstance(paymentId, insertTransaction());

    await restoreUpcomingPaymentInstance(paidId);

    expect(instanceStatus(paidId)).toBe("paid");
  });

  it("counts as paid", async () => {
    const { paymentId, instanceId } = addMonthlyPayment();
    await markInstancePaidOther(instanceId);

    expect((await getUpcomingPaymentById(paymentId))?.paidCount).toBe(1);
    expect((await getAllUpcomingPayments()).find((row) => row.id === paymentId)?.paidCount).toBe(1);
  });
});

describe("getAllUpcomingPayments", () => {
  useTestDb();

  it("returns how many instances exist and the last due date", async () => {
    const paymentId = insertUpcomingPayment({ recurrence: "monthly", firstDueDate: day(2026, 10, 5) });
    insertPaidInstance(paymentId, insertTransaction(), day(2026, 10, 5));
    insertPendingInstance(paymentId, day(2026, 12, 5));
    insertPendingInstance(paymentId, day(2026, 11, 5));
    const emptyId = insertUpcomingPayment();

    const rows = await getAllUpcomingPayments();

    expect(rows.find((row) => row.id === paymentId)).toMatchObject({
      instanceCount: 3,
      lastDueDate: day(2026, 12, 5),
    });
    expect(rows.find((row) => row.id === emptyId)).toMatchObject({
      instanceCount: 0,
      lastDueDate: null,
    });
  });
  describe("completed", () => {
    beforeEach(() => {
      jest.useFakeTimers({ now: new Date(2026, 11, 10, 12) });
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const addEndingPayment = () =>
      insertUpcomingPayment({
        recurrence: "monthly",
        firstDueDate: day(2026, 10, 15),
        endDate: day(2026, 12, 20),
      });

    it("is completed once the last date is paid, before the end date comes", async () => {
      const paymentId = addEndingPayment();
      insertPaidInstance(paymentId, insertTransaction(), day(2026, 11, 15));
      insertPaidInstance(paymentId, insertTransaction(), day(2026, 12, 15));

      const rows = await getAllUpcomingPayments();

      expect(rows.find((row) => row.id === paymentId)?.completed).toBe(true);
      expect((await getUpcomingPaymentById(paymentId))?.completed).toBe(true);
    });

    it("is not completed while the last date is missed", async () => {
      const paymentId = addEndingPayment();
      insertPaidInstance(paymentId, insertTransaction(), day(2026, 11, 15));
      insertPendingInstance(paymentId, day(2026, 12, 5));
      db.update(upcomingPayments)
        .set({ endDate: day(2026, 12, 6) })
        .where(eq(upcomingPayments.id, paymentId))
        .run();

      const rows = await getAllUpcomingPayments();

      expect(rows.find((row) => row.id === paymentId)?.completed).toBe(false);
      expect((await getUpcomingPaymentById(paymentId))?.completed).toBe(false);
    });
  });
});
