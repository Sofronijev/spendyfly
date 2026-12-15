import { eq } from "drizzle-orm";
import { db } from "db";
import { transactions, wallet } from "db/schema";
import { changeCurrentBalance, setWalletStartingBalance } from "app/services/walletQueries";
import { MAX_AMOUNT } from "modules/numbers";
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
