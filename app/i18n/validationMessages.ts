import { t } from "i18next";
import { setLocale } from "yup";

const required = () => t("validation.required");
const invalid = () => t("validation.invalid");

// Used only by rules without their own message
export const setValidationMessages = () =>
  setLocale({
    mixed: { default: invalid, required, defined: required, notNull: required, oneOf: invalid, notType: invalid },
    string: { max: ({ max }) => t("validation.tooLong", { max }) },
    number: { integer: () => t("validation.wholeNumber") },
  });
