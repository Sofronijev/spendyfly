import { AnySchema, ValidationError } from "yup";

// Every field error the form would show, as { field: message }; empty when the values are valid.
export const validationErrors = (schema: AnySchema, values: object) => {
  try {
    schema.validateSync(values, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    return Object.fromEntries(error.inner.map((e) => [e.path, e.message]));
  }
};
