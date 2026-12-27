import { TransferWithTransactions, Wallet } from "db";
import { sameCurrency } from "modules/currency";
import { formatIsoDate } from "modules/timeAndDate";
import * as Yup from "yup";
import { MAX_AMOUNT } from "modules/numbers";
import { t } from "app/i18n";

export type TransferFromInputs = {
  date: string;
  amountTo: number;
  amountFrom: number;
  walletIdTo: string;
  walletIdFrom: string;
};

export const transactionValidationSchema = Yup.object({
  date: Yup.string().required(),
  amountTo: Yup.number()
    .typeError(t("validation.invalidAmount"))
    .required(t("validation.enterTransferAmount"))
    .moreThan(0, t("validation.amountAboveZero"))
    .max(MAX_AMOUNT, t("validation.amountTooLarge")),
  amountFrom: Yup.number()
    .typeError(t("validation.invalidAmount"))
    .required(t("validation.enterTransferAmount"))
    .moreThan(0, t("validation.amountAboveZero"))
    .max(MAX_AMOUNT, t("validation.amountTooLarge")),
  walletIdTo: Yup.number()
    .required(t("validation.selectWallet")),
  walletIdFrom: Yup.number()
    .required(t("validation.selectWallet"))
    .test("notEqual", t("validation.sameWalletTransfer"), function (value) {
      const { walletIdTo } = this.parent;
      return value !== walletIdTo;
    }),
});

// With one currency the form shows a single amount, so the hidden one must match it
export const selectTransferWallet = (
  values: TransferFromInputs,
  field: "walletIdFrom" | "walletIdTo",
  walletId: number,
  wallets: Pick<Wallet, "walletId" | "currencyCode">[],
): TransferFromInputs => {
  const next = { ...values, [field]: `${walletId}` };
  const currencyOf = (id: string) =>
    wallets.find((wallet) => wallet.walletId === Number(id))?.currencyCode;

  return sameCurrency(currencyOf(next.walletIdFrom), currencyOf(next.walletIdTo))
    ? { ...next, amountTo: next.amountFrom }
    : next;
};

export const formatInitialTransferEditData = (transfer: TransferWithTransactions) => {
  return {
    date: formatIsoDate(transfer.date ?? new Date()),
    walletIdFrom: transfer.fromWalletId?.toString() ?? "",
    amountFrom: Math.abs(Number(transfer.fromTransaction?.amount ?? 0)),
    walletIdTo: transfer.toWalletId?.toString() || "",
    amountTo: Math.abs(Number(transfer.toTransaction?.amount ?? 0)),
  };
};
