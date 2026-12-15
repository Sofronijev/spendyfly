import { asc } from "drizzle-orm";
import { db } from "db";
import { transactions, transfer } from "db/schema";
import {
  addTransferTransactions,
  deleteTransferTransactions,
  editTransferTransactions,
} from "app/services/transferQueries";
import { failWrites } from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const allTransactions = () => db.select().from(transactions).orderBy(asc(transactions.id)).all();

const allTransfers = () => db.select().from(transfer).all();

const transferOf100 = {
  date: "2026-12-10T12:00:00+01:00",
  amountFrom: 100,
  amountTo: 100,
  walletIdFrom: 1,
  walletIdTo: 2,
};

const addSavedTransfer = async () => {
  await addTransferTransactions(transferOf100);
  const [saved] = allTransfers();
  return {
    transferId: saved.id,
    fromTransactionId: saved.fromTransactionId,
    toTransactionId: saved.toTransactionId,
  };
};

describe("transfers", () => {
  useTestDb();

  it("adds both sides of a transfer", async () => {
    await addTransferTransactions(transferOf100);

    const [saved] = allTransfers();
    expect(allTransactions()).toMatchObject([
      { amount: -100, wallet_id: 1, transfer_id: saved.id },
      { amount: 100, wallet_id: 2, transfer_id: saved.id },
    ]);
  });

  it("adds no transaction when saving the transfer fails", async () => {
    failWrites(transfer, "INSERT");

    await expect(addTransferTransactions(transferOf100)).rejects.toThrow();

    expect(allTransactions()).toEqual([]);
  });

  it("changes nothing when editing a transfer fails", async () => {
    const ids = await addSavedTransfer();
    failWrites(transactions, "UPDATE");

    await expect(
      editTransferTransactions({
        ...transferOf100,
        ...ids,
        date: "2026-12-11T12:00:00+01:00",
        amountFrom: 50,
        amountTo: 50,
      }),
    ).rejects.toThrow();

    expect(allTransfers()).toMatchObject([{ date: "2026-12-10T12:00:00+01:00" }]);
    expect(allTransactions().map((row) => row.amount)).toEqual([-100, 100]);
  });

  it("keeps both sides when deleting the transfer fails", async () => {
    const ids = await addSavedTransfer();
    failWrites(transfer, "DELETE");

    await expect(deleteTransferTransactions(ids)).rejects.toThrow();

    expect(allTransactions().map((row) => row.amount)).toEqual([-100, 100]);
  });
});
