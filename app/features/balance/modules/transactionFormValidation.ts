import * as Yup from "yup";
import { Category, Type } from "db";
import { MAX_AMOUNT } from "modules/numbers";
import { validationStrings } from "constants/strings";

export type TransactionFromInputs = {
  date: string;
  amount: number;
  description: string;
  category: Category | null;
  type: Type | null;
  walletId: string;
  linkedUpcomingInstanceId: number | null;
};

export const transactionValidationSchema = Yup.object({
  date: Yup.string().required().label(validationStrings.labels.date),
  amount: Yup.number()
    .typeError(validationStrings.invalidAmount)
    .required(validationStrings.enterTransactionAmount)
    .moreThan(0, validationStrings.amountAboveZero)
    .max(MAX_AMOUNT, validationStrings.amountTooLarge)
    .label(validationStrings.labels.amount),
  category: Yup.object().required(validationStrings.chooseCategory).label(validationStrings.labels.category),
  type: Yup.object()
    .nullable()
    .when("category", ([category], schema) => {
      if (category?.id === 12) {
        return schema.required(validationStrings.chooseCorrectionOption);
      }
      return schema.notRequired();
    })
    .label(validationStrings.labels.type),
  walletId: Yup.number().required().label(validationStrings.labels.wallet),
});
