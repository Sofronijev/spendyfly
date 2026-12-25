import { TransferWithTransactions } from "db";
import { formatIsoDate } from "modules/timeAndDate";
import * as Yup from "yup";
import { MAX_AMOUNT } from "modules/numbers";
import { validationStrings } from "constants/strings";

export const transactionValidationSchema = Yup.object({
  date: Yup.string().required().label(validationStrings.labels.date),
  amountTo: Yup.number()
    .typeError(validationStrings.invalidAmount)
    .required(validationStrings.enterTransferAmount)
    .moreThan(0, validationStrings.amountAboveZero)
    .max(MAX_AMOUNT, validationStrings.amountTooLarge)
    .label(validationStrings.labels.amount),
  amountFrom: Yup.number()
    .typeError(validationStrings.invalidAmount)
    .required(validationStrings.enterTransferAmount)
    .moreThan(0, validationStrings.amountAboveZero)
    .max(MAX_AMOUNT, validationStrings.amountTooLarge)
    .label(validationStrings.labels.amount),
  walletIdTo: Yup.number().required(validationStrings.selectWallet).label(validationStrings.labels.wallet),
  walletIdFrom: Yup.number()
    .required(validationStrings.selectWallet)
    .label(validationStrings.labels.wallet)
    .test("notEqual", validationStrings.sameWalletTransfer, function (value) {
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
