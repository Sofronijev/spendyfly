import { db } from "db";
import { transactions, upcomingPaymentInstances, upcomingPayments } from "db/schema";
import { addUpcomingPayment, hardDeleteUpcomingPayment } from "app/services/upcomingPaymentQueries";
import {
  failWrites,
  insertPaidInstance,
  insertTransaction,
  insertUpcomingPayment,
} from "tests/shared/dbSeed";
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
