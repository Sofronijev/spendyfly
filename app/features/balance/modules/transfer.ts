import { TransferWithTransactions } from "db";
import { formatIsoDate } from "modules/timeAndDate";
import * as Yup from "yup";
import { MAX_AMOUNT } from "modules/numbers";
import { t } from "app/i18n";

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

export const formatInitialTransferEditData = (transfer: TransferWithTransactions) => {
  return {
    date: formatIsoDate(transfer.date ?? new Date()),
    walletIdFrom: transfer.fromWalletId?.toString() ?? "",
    amountFrom: Math.abs(Number(transfer.fromTransaction?.amount ?? 0)),
    walletIdTo: transfer.toWalletId?.toString() || "",
    amountTo: Math.abs(Number(transfer.toTransaction?.amount ?? 0)),
  };
};
