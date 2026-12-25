import * as Yup from "yup";
import { Category, Type } from "db";
import { CUSTOM_INTERVAL_UNIT_VALUES, RECURRENCE_VALUES } from "db/schema";
import { MAX_AMOUNT } from "modules/numbers";
import { validationStrings } from "constants/strings";
import { CustomIntervalUnit, Recurrence } from "./types";

export type UpcomingPaymentFormInputs = {
  date: string;
  amount: number;
  description: string;
  category: Category | null;
  type: Type | null;
  currencyCode: string;
  currencySymbol: string;
  name: string;
  recurrence: Recurrence;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
  endDate: string | null;
};

export const upcomingPaymentValidationSchema = Yup.object({
  date: Yup.string().required().label(validationStrings.labels.date),
  amount: Yup.number()
    .typeError(validationStrings.invalidAmount)
    .min(0, validationStrings.amountNotNegative)
    .max(MAX_AMOUNT, validationStrings.amountTooLarge)
    .label(validationStrings.labels.amount),
  category: Yup.object().required(validationStrings.chooseCategory).label(validationStrings.labels.category),
  type: Yup.object().nullable().notRequired().label(validationStrings.labels.type),
  currencyCode: Yup.string().trim().label(validationStrings.labels.currency),
  currencySymbol: Yup.string(),
  name: Yup.string().trim().required(validationStrings.enterName).max(255),
  recurrence: Yup.string().oneOf([...RECURRENCE_VALUES]).required(),
  customIntervalValue: Yup.number()
    .nullable()
    .when("recurrence", {
      is: "custom",
      then: (schema) =>
        schema
          .typeError(validationStrings.enterNumber)
          .required(validationStrings.enterInterval)
          .integer()
          .moreThan(0, validationStrings.intervalAboveZero),
      otherwise: (schema) => schema.notRequired(),
    }),
  customIntervalUnit: Yup.string()
    .nullable()
    .when("recurrence", {
      is: "custom",
      then: (schema) =>
        schema
          .oneOf([...CUSTOM_INTERVAL_UNIT_VALUES], validationStrings.pickIntervalUnit)
          .required(validationStrings.pickIntervalUnit),
      otherwise: (schema) => schema.notRequired(),
    }),
  endDate: Yup.string()
    .nullable()
    .when(["recurrence", "date"], {
      is: (recurrence: Recurrence) => recurrence !== "none",
      then: (schema) =>
        schema.test("after-start", validationStrings.endAfterStart, function (value) {
          if (!value) return true;
          const { date } = this.parent as { date: string };
          return new Date(value).getTime() > new Date(date).getTime();
        }),
      otherwise: (schema) => schema.notRequired(),
    }),
});
