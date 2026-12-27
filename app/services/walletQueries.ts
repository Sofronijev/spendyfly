import { db } from "db";
import { transactions, transfer, users, wallet } from "db/schema";
import { eq, getTableColumns, sql, and, gte, lt, count, or, ne } from "drizzle-orm";
import { addTransaction } from "./transactionQueries";
import {
  DeletionScope,
  findInstancesLosingPayment,
  recomputeInstanceStatus,
} from "./upcomingPaymentQueries";
import { formatIsoDate } from "modules/timeAndDate";
import { CategoryNumber, typeIds } from "modules/categories";
import { MAX_AMOUNT } from "modules/numbers";
import { getStoredWalletName, getWalletName } from "modules/seedNames";
import { addDays, format } from "date-fns";
import { getBalanceHistoryRange } from "app/features/balance/modules/balanceHistory";
import { t } from "app/i18n";

export const getAllWalletsWithBalance = async () => {
  const rows = await db
    .select({
      ...getTableColumns(wallet),
      currentBalance:
        sql`COALESCE(SUM(${transactions.amount}), 0) + ${wallet.startingBalance}`.mapWith(
          transactions.amount
        ),
    })
    .from(transactions)
    .rightJoin(wallet, eq(wallet.walletId, transactions.wallet_id))
    .groupBy(
      wallet.walletId,
      wallet.startingBalance,
      wallet.walletName,
      wallet.currencyCode,
      wallet.currencySymbol
    );
  return rows.map((row) => ({ ...row, walletName: getWalletName(row.walletId, row.walletName) }));
};

const isValidAmount = (amount: number) => Math.abs(amount) <= MAX_AMOUNT;

export const setWalletStartingBalance = async (walletId: number, amount: number) => {
  if (!isValidAmount(amount)) throw new Error(`Invalid starting balance: ${amount}`);
  await db.update(wallet).set({ startingBalance: amount }).where(eq(wallet.walletId, walletId));
};

export const changeCurrentBalance = async (
  wallet_id: number,
  currentBalance: number,
  newBalance: number
) => {
  const balanceDifference = Number((newBalance - currentBalance).toFixed(2));
  if (!isValidAmount(newBalance) || !Number.isFinite(balanceDifference)) {
    throw new Error(`Invalid balance: ${newBalance}`);
  }
  const isPositive = balanceDifference >= 0;
  const type = isPositive ? typeIds.transfer_received : typeIds.transfer_send;

  return addTransaction({
    amount: balanceDifference,
    categoryId: CategoryNumber.balanceCorrection,
    type_id: type,
    wallet_id,
    date: formatIsoDate(new Date()),
    description: t("changeBalance.correctionDescription", { newBalance: `${newBalance}` }),
  });
};

export const getWalletInfo = async (walletId: number) => {
  const row = await db.query.wallet.findFirst({
    where: eq(wallet.walletId, walletId),
  });
  return row && { ...row, walletName: getWalletName(row.walletId, row.walletName) };
};

export const setWalletCurrency = (walletId: number, currencyCode: string, currencySymbol: string) =>
  db.update(wallet).set({ currencyCode, currencySymbol }).where(eq(wallet.walletId, walletId));

export const setColorCurrency = (walletId: number, color: string) =>
  db.update(wallet).set({ color }).where(eq(wallet.walletId, walletId));

export const createNewWallet = (walletName: string) => db.insert(wallet).values({ walletName });

export const setWalletName = async (walletId: number, walletName: string) => {
  const name = walletName.trim();
  if (!name) return;
  const stored = db
    .select({ walletName: wallet.walletName })
    .from(wallet)
    .where(eq(wallet.walletId, walletId))
    .get();
  await db
    .update(wallet)
    .set({ walletName: getStoredWalletName(walletId, name, stored?.walletName ?? name) })
    .where(eq(wallet.walletId, walletId));
};

// Upcoming payments don't belong to a wallet, so deleting one never deletes a payment
const walletScope = (walletId: number): DeletionScope => ({
  transactions: eq(transactions.wallet_id, walletId),
  upcomingPayments: sql`false`,
});

export type WalletDeletionImpact = {
  transactions: number;
  transfers: number;
  unpaidInstances: number;
};

export const getWalletDeletionImpact = async (walletId: number): Promise<WalletDeletionImpact> => {
  const [transactionCount] = await db
    .select({ count: count() })
    .from(transactions)
    .where(eq(transactions.wallet_id, walletId));
  const [transferCount] = await db
    .select({ count: count() })
    .from(transfer)
    .where(
      and(
        or(eq(transfer.fromWalletId, walletId), eq(transfer.toWalletId, walletId)),
        ne(transfer.fromWalletId, transfer.toWalletId)
      )
    );
  const { unpaidCount } = findInstancesLosingPayment(db, walletScope(walletId));

  return {
    transactions: transactionCount?.count ?? 0,
    transfers: transferCount?.count ?? 0,
    unpaidInstances: unpaidCount,
  };
};

export const deleteWallet = async (walletId: number) => {
  db.transaction((trx) => {
    const { instanceIds } = findInstancesLosingPayment(trx, walletScope(walletId));
    trx.delete(wallet).where(eq(wallet.walletId, walletId)).run();
    for (const instanceId of instanceIds) {
      recomputeInstanceStatus(instanceId, trx);
    }
    const user = trx.select({ selectedWalletId: users.selectedWalletId }).from(users).get();

    // if selected wallet is deleted, need to set new selected wallet from the ones in the db
    if (user?.selectedWalletId === walletId) {
      const nextWallet = trx.select({ walletId: wallet.walletId }).from(wallet).get();
      if (nextWallet) {
        trx.update(users).set({ selectedWalletId: nextWallet.walletId }).run();
      }
    }
  });
};

export const getWalletBalanceHistory = async (walletId: number, days: number = 30) => {
  const { startDate, start, end } = getBalanceHistoryRange(days, new Date());

  const startingTx = await db
    .select({
      sum: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`.mapWith(Number),
    })
    .from(transactions)
    .where(
      and(eq(transactions.wallet_id, walletId), lt(transactions.date, start))
    );

  const walletData = await db
    .select({
      startingBalance: wallet.startingBalance,
    })
    .from(wallet)
    .where(eq(wallet.walletId, walletId))
    .limit(1);

  const runningBalanceStart = (walletData[0]?.startingBalance ?? 0) + (startingTx[0]?.sum ?? 0);

  // Uzmi sve transakcije za period od startDate do danas
  const periodTransactions = await db
    .select({
      amount: transactions.amount,
      date: transactions.date,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.wallet_id, walletId),
        gte(transactions.date, start),
        lt(transactions.date, end)
      )
    )
    .orderBy(transactions.date);

  // Grupisanje transakcija po danu
  const transactionsByDate = new Map<string, number>();
  periodTransactions.forEach((transaction) => {
    const day = format(new Date(transaction.date), "yyyy-MM-dd");
    transactionsByDate.set(day, (transactionsByDate.get(day) ?? 0) + transaction.amount);
  });

  //  Generiši running total za poslednjih 'days' dana
  let runningBalance = runningBalanceStart;
  const result = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(startDate, i);
    const dateOnly = format(date, "yyyy-MM-dd");

    const dailyChange = transactionsByDate.get(dateOnly) ?? 0;
    runningBalance += dailyChange;

    result.push({
      date: dateOnly,
      totalBalance: Number(runningBalance.toFixed(2)),
    });
  }
  return result;
};
