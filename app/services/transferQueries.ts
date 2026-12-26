import { db } from "db";
import { transactions, transfer } from "db/schema";
import { eq, inArray } from "drizzle-orm";
import { formatIsoDate } from "modules/timeAndDate";
import { CategoryNumber, typeIds } from "modules/categories";
import { getWalletInfo } from "./walletQueries";
import { t } from "app/i18n";

export type AddTransfer = {
  date: string;
  amountTo: number;
  amountFrom: number;
  walletIdTo: number;
  walletIdFrom: number;
};

export type EditTransfer = AddTransfer & {
  fromTransactionId: number;
  toTransactionId: number;
  transferId: number;
};

export type DeleteTransfer = {
  transferId: number;
  fromTransactionId: number;
  toTransactionId: number;
};

export const getTransferId = (id: number) =>
  db.query.transfer.findFirst({
    where: eq(transfer.id, id),
    with: { fromTransaction: true, toTransaction: true },
  });

export const addTransferTransactions = async (transferData: AddTransfer) => {
  const { amountFrom, amountTo, date, walletIdFrom, walletIdTo } = transferData;
  const walletFrom = await getWalletInfo(walletIdFrom);
  const walletTo = await getWalletInfo(walletIdTo);

  db.transaction((trx) => {
    const fromTransactionId = trx
      .insert(transactions)
      .values({
        amount: -Math.abs(amountFrom),
        date: formatIsoDate(date),
        type_id: typeIds.transfer_send,
        categoryId: CategoryNumber.balanceCorrection,
        wallet_id: walletIdFrom,
        description: t("transfer.toWalletDescription", { walletName: walletTo?.walletName ?? "" }),
      })
      .returning({ id: transactions.id })
      .get().id;

    const toTransactionId = trx
      .insert(transactions)
      .values({
        amount: Math.abs(amountTo),
        date: formatIsoDate(date),
        type_id: typeIds.transfer_received,
        categoryId: CategoryNumber.balanceCorrection,
        wallet_id: walletIdTo,
        description: t("transfer.fromWalletDescription", {
          walletName: walletFrom?.walletName ?? "",
        }),
      })
      .returning({ id: transactions.id })
      .get().id;

    const transferId = trx
      .insert(transfer)
      .values({
        date: formatIsoDate(date),
        fromWalletId: walletIdFrom,
        toWalletId: walletIdTo,
        fromTransactionId,
        toTransactionId,
      })
      .returning({ id: transfer.id })
      .get().id;

    trx
      .update(transactions)
      .set({ transfer_id: transferId })
      .where(inArray(transactions.id, [fromTransactionId, toTransactionId]))
      .run();
  });
};

export const editTransferTransactions = async (transferData: EditTransfer) => {
  const {
    amountFrom,
    amountTo,
    date,
    walletIdFrom,
    walletIdTo,
    fromTransactionId,
    toTransactionId,
    transferId,
  } = transferData;

  db.transaction((trx) => {
    trx
      .update(transfer)
      .set({ date: formatIsoDate(date), fromWalletId: walletIdFrom, toWalletId: walletIdTo })
      .where(eq(transfer.id, transferId))
      .run();

    trx
      .update(transactions)
      .set({ date: formatIsoDate(date), wallet_id: walletIdFrom, amount: -Math.abs(amountFrom) })
      .where(eq(transactions.id, fromTransactionId))
      .run();
    trx
      .update(transactions)
      .set({ date: formatIsoDate(date), wallet_id: walletIdTo, amount: Math.abs(amountTo) })
      .where(eq(transactions.id, toTransactionId))
      .run();
  });
};

export const deleteTransferTransactions = async (data: DeleteTransfer) => {
  const { transferId, fromTransactionId, toTransactionId } = data;
  db.transaction((trx) => {
    trx.delete(transactions).where(eq(transactions.id, fromTransactionId)).run();
    trx.delete(transactions).where(eq(transactions.id, toTransactionId)).run();
    trx.delete(transfer).where(eq(transfer.id, transferId)).run();
  });
};
