import { CategoriesWithType, TransactionWithDetails, Wallet } from "db";
import { formatIsoDate } from "modules/timeAndDate";
import { UpcomingPaymentInstanceContext } from "app/queries/upcomingPayments";
import { withoutTypes } from "modules/categories";
import { sameCurrency } from "modules/currency";
import { TransactionFromInputs } from "./transactionFormValidation";

const resolveWalletId = (wallets: Wallet[], preferredId: number | undefined): string => {
  const preferred = wallets.find((w) => w.walletId === preferredId);
  const fallback = preferred ?? wallets[0];
  return fallback ? `${fallback.walletId}` : "";
};

export const getDefaultInitialValues = (
  wallets: Wallet[],
  selectedWalletId: number | undefined,
  today: Date,
): TransactionFromInputs => ({
  date: formatIsoDate(today),
  amount: 0,
  description: "",
  category: null,
  type: null,
  walletId: resolveWalletId(wallets, selectedWalletId),
  linkedUpcomingInstanceId: null,
});

export const formatEditInitialValues = (
  transaction: TransactionWithDetails,
): TransactionFromInputs => ({
  date: formatIsoDate(transaction.date),
  amount: Math.abs(transaction.amount),
  description: transaction.description ?? "",
  category: transaction.category,
  type: transaction.type,
  walletId: `${transaction.wallet_id}`,
  linkedUpcomingInstanceId: transaction.upcomingPayment?.instanceId ?? null,
});

type PayDeps = {
  wallets: Wallet[];
  categoriesById: Record<number, CategoriesWithType>;
  selectedWalletId: number | undefined;
  today: Date;
};

export const formatPayInitialValues = (
  ctx: UpcomingPaymentInstanceContext,
  { wallets, categoriesById, selectedWalletId, today }: PayDeps,
): TransactionFromInputs => {
  // Same wallet the user sees selected in the app; never swapped silently for another currency.
  const chosenWallet =
    wallets.find((w) => w.walletId === selectedWalletId) ?? wallets[0];
  const isSameCurrency = chosenWallet
    ? sameCurrency(chosenWallet.currencyCode, ctx.currencyCode)
    : true;
  const category = categoriesById[ctx.categoryId] ?? null;
  const type = ctx.typeId != null ? category?.types.find((t) => t.id === ctx.typeId) ?? null : null;
  return {
    date: formatIsoDate(today),
    amount: isSameCurrency && ctx.expectedAmount != null ? ctx.expectedAmount : 0,
    description: ctx.paymentDescription ?? "",
    category: category && withoutTypes(category),
    type,
    walletId: chosenWallet ? `${chosenWallet.walletId}` : "",
    linkedUpcomingInstanceId: ctx.instanceId,
  };
};
