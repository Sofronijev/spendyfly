import * as Yup from "yup";
import { Category, Type } from "db";
import { CUSTOM_INTERVAL_UNIT_VALUES, RECURRENCE_VALUES } from "db/schema";
import { MAX_AMOUNT } from "modules/numbers";
import { t } from "app/i18n";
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
  date: Yup.string().required().label(t("validation.labels.date")),
  amount: Yup.number()
    .typeError(t("validation.invalidAmount"))
    .min(0, t("validation.amountNotNegative"))
    .max(MAX_AMOUNT, t("validation.amountTooLarge"))
    .label(t("validation.labels.amount")),
  category: Yup.object()
    .required(t("validation.chooseCategory"))
    .label(t("validation.labels.category")),
  type: Yup.object().nullable().notRequired().label(t("validation.labels.type")),
  currencyCode: Yup.string().trim().label(t("validation.labels.currency")),
  currencySymbol: Yup.string(),
  name: Yup.string().trim().required(t("validation.enterName")).max(255),
  recurrence: Yup.string()
    .oneOf([...RECURRENCE_VALUES])
    .required(),
  customIntervalValue: Yup.number()
    .nullable()
    .when("recurrence", {
      is: "custom",
      then: (schema) =>
        schema
          .typeError(t("validation.enterNumber"))
          .required(t("validation.enterInterval"))
          .integer()
          .moreThan(0, t("validation.intervalAboveZero")),
      otherwise: (schema) => schema.notRequired(),
    }),
  customIntervalUnit: Yup.string()
    .nullable()
    .when("recurrence", {
      is: "custom",
      then: (schema) =>
        schema
          .oneOf([...CUSTOM_INTERVAL_UNIT_VALUES], t("validation.pickIntervalUnit"))
          .required(t("validation.pickIntervalUnit")),
      otherwise: (schema) => schema.notRequired(),
    }),
  endDate: Yup.string()
    .nullable()
    .when(["recurrence", "date"], {
      is: (recurrence: Recurrence) => recurrence !== "none",
      then: (schema) =>
        schema.test("after-start", t("validation.endAfterStart"), function (value) {
          if (!value) return true;
          const { date } = this.parent as { date: string };
          return new Date(value).getTime() > new Date(date).getTime();
        }),
      otherwise: (schema) => schema.notRequired(),
    }),
});
