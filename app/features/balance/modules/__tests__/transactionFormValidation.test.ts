import { CategoryNumber } from "modules/categories";
import { transactionValidationSchema } from "app/features/balance/modules/transactionFormValidation";
import { validationErrors } from "tests/shared/validationErrors";

const values = (extra: object = {}) => ({
  date: "2026-12-07T10:00:00+01:00",
  amount: 150,
  description: "",
  category: { id: 3, name: "Food" },
  type: null,
  walletId: "1",
  linkedUpcomingInstanceId: null,
  ...extra,
});

const errors = (extra: object = {}) => validationErrors(transactionValidationSchema, values(extra));

describe("transactionValidationSchema", () => {
  it("accepts a regular transaction without a type", () => {
    expect(errors()).toEqual({});
  });

  it("requires an amount greater than zero", () => {
    expect(errors({ amount: 0 })).toEqual({ amount: "Amount must be greater than 0" });
    expect(errors({ amount: -5 })).toEqual({ amount: "Amount must be greater than 0" });
    expect(errors({ amount: "abc" })).toEqual({
      amount: "Please enter a valid number for the amount",
    });
    expect(errors({ amount: 0.01 })).toEqual({});
  });

  it("allows amounts up to 999 999 999 999,99", () => {
    expect(errors({ amount: 999999999999.99 })).toEqual({});
    expect(errors({ amount: 1000000000000 })).toEqual({ amount: "Amount is too large" });
    expect(errors({ amount: Infinity })).toEqual({ amount: "Amount is too large" });
  });

  it("requires a category", () => {
    expect(errors({ category: null })).toEqual({ category: "Please choose a category" });
  });

  it("requires an option for balance correction", () => {
    const balanceCorrection = { id: CategoryNumber.balanceCorrection, name: "Balance correction" };
    expect(errors({ category: balanceCorrection })).toEqual({
      type: "Balance correction requires selecting an option.",
    });
    expect(errors({ category: balanceCorrection, type: { id: 1, name: "Income" } })).toEqual({});
  });

  it("requires a wallet", () => {
    expect(errors({ walletId: undefined })).toHaveProperty("walletId");
    expect(errors({ walletId: null })).toHaveProperty("walletId");
    expect(errors({ walletId: "" })).toHaveProperty("walletId");
  });
});
