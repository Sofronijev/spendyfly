import { eq } from "drizzle-orm";
import { db } from "db";
import { transactions, users, wallet } from "db/schema";
import {
  changeCurrentBalance,
  deleteWallet,
  getWalletDeletionImpact,
  setWalletStartingBalance,
} from "app/services/walletQueries";
import { addTransferTransactions } from "app/services/transferQueries";
import { MAX_AMOUNT } from "modules/numbers";
import {
  failWrites,
  insertPaidInstance,
  insertTransaction,
  insertUpcomingPayment,
  instanceStatus,
} from "tests/shared/dbSeed";
import { useTestDb } from "tests/shared/testDb";

jest.mock("expo-sqlite", () => jest.requireActual("tests/shared/nodeSqliteClient").expoSqliteMock);

const startingBalance = (walletId: number) =>
  db.select().from(wallet).where(eq(wallet.walletId, walletId)).get()?.startingBalance;

const walletTransactions = (walletId: number) =>
  db.select().from(transactions).where(eq(transactions.wallet_id, walletId)).all();

describe("setWalletStartingBalance", () => {
  useTestDb();

  it("saves the starting balance", async () => {
    await setWalletStartingBalance(1, 150.5);
    expect(startingBalance(1)).toBe(150.5);
  });

  it("allows the largest amount either way", async () => {
    await setWalletStartingBalance(1, -MAX_AMOUNT);
    expect(startingBalance(1)).toBe(-MAX_AMOUNT);
  });

  it.each([Infinity, -Infinity, NaN, MAX_AMOUNT + 1, -MAX_AMOUNT - 1])(
    "rejects %p and keeps the balance",
    async (amount) => {
      await expect(setWalletStartingBalance(1, amount)).rejects.toThrow();
      expect(startingBalance(1)).toBe(0);
    },
  );
});

describe("changeCurrentBalance", () => {
  useTestDb();

  it("adds a correction transaction for the difference", async () => {
    await changeCurrentBalance(1, 100, 80);
    expect(walletTransactions(1)).toMatchObject([{ amount: -20 }]);
  });

  it.each([Infinity, -Infinity, NaN, MAX_AMOUNT + 1, -MAX_AMOUNT - 1])(
    "rejects %p without adding a transaction",
    async (amount) => {
      await expect(changeCurrentBalance(1, 100, amount)).rejects.toThrow();
      expect(walletTransactions(1)).toEqual([]);
    },
  );
});

describe("deleteWallet", () => {
  useTestDb();

  const selectedWalletId = () => db.select().from(users).get()?.selectedWalletId;

  it("selects another wallet when the selected one is deleted", async () => {
    await deleteWallet(1);

    expect(db.select().from(wallet).all()).toMatchObject([{ walletId: 2 }]);
    expect(selectedWalletId()).toBe(2);
  });

  it("keeps the wallet when selecting another one fails", async () => {
    failWrites(users, "UPDATE");

    await expect(deleteWallet(1)).rejects.toThrow();

    expect(db.select().from(wallet).all()).toHaveLength(2);
  });

  it("marks a payment unpaid when its paying transaction is deleted", async () => {
    const instanceId = insertPaidInstance(
      insertUpcomingPayment(),
      insertTransaction({ wallet_id: 1 }),
    );

    await deleteWallet(1);

    expect(instanceStatus(instanceId)).toBe("pending");
  });

  it("keeps a payment paid from another wallet", async () => {
    const instanceId = insertPaidInstance(
      insertUpcomingPayment(),
      insertTransaction({ wallet_id: 2 }),
    );

    await deleteWallet(1);

    expect(instanceStatus(instanceId)).toBe("paid");
  });

  it("keeps the other wallet's side of a transfer", async () => {
    await addTransferTransactions(transferFrom1To2);

    await deleteWallet(1);

    expect(walletTransactions(2)).toMatchObject([{ amount: 100, transfer_id: null }]);
  });
});

const transferFrom1To2 = {
  date: "2026-12-10T12:00:00+01:00",
  amountFrom: 100,
  amountTo: 100,
  walletIdFrom: 1,
  walletIdTo: 2,
};

describe("getWalletDeletionImpact", () => {
  useTestDb();

  it("is empty for a wallet without transactions", async () => {
    insertTransaction({ wallet_id: 2 });

    await expect(getWalletDeletionImpact(1)).resolves.toEqual({
      transactions: 0,
      transfers: 0,
      unpaidInstances: 0,
    });
  });

  it("counts its transactions, transfers and the payments it marks unpaid", async () => {
    insertTransaction({ wallet_id: 1 });
    insertTransaction({ wallet_id: 2 });
    await addTransferTransactions(transferFrom1To2);
    insertPaidInstance(insertUpcomingPayment(), insertTransaction({ wallet_id: 1 }));
    insertPaidInstance(insertUpcomingPayment(), insertTransaction({ wallet_id: 2 }));

    await expect(getWalletDeletionImpact(1)).resolves.toEqual({
      transactions: 3,
      transfers: 1,
      unpaidInstances: 1,
    });
  });
});
