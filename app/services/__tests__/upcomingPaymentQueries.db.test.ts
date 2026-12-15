import { asc, eq } from "drizzle-orm";
import { addMonths, startOfMonth } from "date-fns";
import { db } from "db";
import { transactions, upcomingPaymentInstances, upcomingPayments } from "db/schema";
import {
  addUpcomingPayment,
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
