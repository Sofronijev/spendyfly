import * as Yup from "yup";
import { Category, Type } from "db";
import { MAX_AMOUNT } from "modules/numbers";
import { t } from "app/i18n";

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
  date: Yup.string().required(),
  amount: Yup.number()
    .typeError(t("validation.invalidAmount"))
    .required(t("validation.enterTransactionAmount"))
    .moreThan(0, t("validation.amountAboveZero"))
    .max(MAX_AMOUNT, t("validation.amountTooLarge")),
  category: Yup.object()
    .required(t("validation.chooseCategory")),
  type: Yup.object()
    .nullable()
    .when("category", ([category], schema) => {
      if (category?.id === 12) {
        return schema.required(t("validation.chooseCorrectionOption"));
      }
      return schema.notRequired();
    }),
  walletId: Yup.number().required(),
});
