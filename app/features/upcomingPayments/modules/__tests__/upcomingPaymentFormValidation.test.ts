import { upcomingPaymentValidationSchema } from "app/features/upcomingPayments/modules/upcomingPaymentFormValidation";
import { validationErrors } from "tests/shared/validationErrors";

const values = (extra: object = {}) => ({
  date: "2026-12-07T14:30:00+01:00",
  amount: 0,
  description: "",
  category: { id: 3, name: "Bills" },
  type: null,
  currencyCode: "",
  currencySymbol: "",
  name: "Rent",
  recurrence: "monthly",
  customIntervalValue: null,
  customIntervalUnit: null,
  endDate: null,
  ...extra,
});

const errors = (extra: object = {}) =>
  validationErrors(upcomingPaymentValidationSchema, values(extra));

describe("upcomingPaymentValidationSchema", () => {
  it("accepts a payment without amount, currency or end date", () => {
    expect(errors()).toEqual({});
  });

  it("requires a name and a category", () => {
    expect(errors({ name: "   " })).toEqual({ name: "Please enter a name" });
    expect(errors({ category: null })).toEqual({ category: "Please choose a category" });
  });

  it("does not allow a negative amount", () => {
    expect(errors({ amount: -1 })).toEqual({ amount: "Amount cannot be negative" });
  });

  it("allows amounts up to 999 999 999 999,99", () => {
    expect(errors({ amount: 999999999999.99 })).toEqual({});
    expect(errors({ amount: 1000000000000 })).toEqual({ amount: "Amount is too large" });
    expect(errors({ amount: Infinity })).toEqual({ amount: "Amount is too large" });
  });

  it("requires a whole interval above zero and a unit for custom recurrence", () => {
    const custom = (value: unknown, unit: unknown) =>
      errors({ recurrence: "custom", customIntervalValue: value, customIntervalUnit: unit });

    expect(custom(3, "week")).toEqual({});
    expect(custom(null, null)).toEqual({
      customIntervalValue: "Enter the interval",
      customIntervalUnit: "Pick an interval unit",
    });
    expect(custom(0, "day")).toEqual({ customIntervalValue: "Interval must be greater than 0" });
    expect(custom(1.5, "day")).toHaveProperty("customIntervalValue");
    expect(custom(2, "year")).toHaveProperty("customIntervalUnit");
  });

  it("ignores the interval fields when the recurrence is not custom", () => {
    expect(errors({ customIntervalValue: 0, customIntervalUnit: "year" })).toEqual({});
  });

  it("requires the end date to be after the first due date", () => {
    expect(errors({ endDate: "2026-12-08T00:00:00+01:00" })).toEqual({});
    expect(errors({ endDate: "2026-12-07T00:00:00+01:00" })).toEqual({
      endDate: "End date must be after the first due date",
    });
  });

  it("does not check the end date for a one-off payment", () => {
    expect(errors({ recurrence: "none", endDate: "2026-01-01T00:00:00+01:00" })).toEqual({});
  });
});
