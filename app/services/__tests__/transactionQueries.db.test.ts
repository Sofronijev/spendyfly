import { asc } from "drizzle-orm";
import { db } from "db";
import { transactions, upcomingPaymentContributions, upcomingPaymentInstances } from "db/schema";
import {
  addTransaction,
  deleteTransaction,
  editTransaction,
} from "app/services/transactionQueries";
import {
  failWrites,
  insertPaidInstance,
  insertPendingInstance,
  insertTransaction,
  insertUpcomingPayment,
  instanceStatus,
} from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const allTransactions = () => db.select().from(transactions).orderBy(asc(transactions.id)).all();

const allContributions = () => db.select().from(upcomingPaymentContributions).all();

describe("writes linked to an upcoming payment", () => {
  useTestDb();

  it("pays the due date when adding a linked transaction", async () => {
    const instanceId = insertPendingInstance(insertUpcomingPayment());

    await addTransaction(
      { amount: -10, categoryId: 3, wallet_id: 1 },
      { linkedUpcomingInstanceId: instanceId },
    );

    expect(instanceStatus(instanceId)).toBe("paid");
    expect(allContributions()).toHaveLength(1);
  });

  it("adds no transaction when the link can't be saved", async () => {
    await expect(
      addTransaction(
        { amount: -10, categoryId: 3, wallet_id: 1 },
        { linkedUpcomingInstanceId: 999 },
      ),
    ).rejects.toThrow();

    expect(allTransactions()).toEqual([]);
  });

  it("keeps the transaction when marking the due date unpaid fails", async () => {
    const transactionId = insertTransaction();
    const instanceId = insertPaidInstance(insertUpcomingPayment(), transactionId);
    failWrites(upcomingPaymentInstances, "UPDATE");

    await expect(deleteTransaction(transactionId)).rejects.toThrow();

    expect(allTransactions()).toMatchObject([{ id: transactionId }]);
    expect(instanceStatus(instanceId)).toBe("paid");
  });

  it("keeps the old amount when linking an edited transaction fails", async () => {
    const transactionId = insertTransaction({ amount: -10 });
    const instanceId = insertPendingInstance(insertUpcomingPayment());
    failWrites(upcomingPaymentContributions, "INSERT");

    await expect(
      editTransaction(transactionId, { amount: -20 }, { linkedUpcomingInstanceId: instanceId }),
    ).rejects.toThrow();

    expect(allTransactions()).toMatchObject([{ amount: -10 }]);
  });
});
