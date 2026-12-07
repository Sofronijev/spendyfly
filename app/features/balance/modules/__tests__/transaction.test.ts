import {
  formatFormAmountValue,
  isIncomeTransaction,
} from "app/features/balance/modules/transaction";

describe("isIncomeTransaction", () => {
  it("follows the category for income and expense categories", () => {
    expect(isIncomeTransaction("income")).toBe(true);
    expect(isIncomeTransaction("expense")).toBe(false);
    // The type cannot override a fixed category.
    expect(isIncomeTransaction("expense", "income")).toBe(false);
    expect(isIncomeTransaction("income", "expense")).toBe(true);
  });

  it("follows the type for custom categories, expense when there is none", () => {
    expect(isIncomeTransaction("custom", "income")).toBe(true);
    expect(isIncomeTransaction("custom", "expense")).toBe(false);
    expect(isIncomeTransaction("custom", null)).toBe(false);
    expect(isIncomeTransaction("custom")).toBe(false);
  });
});

describe("formatFormAmountValue", () => {
  it("stores income as positive and expense as negative", () => {
    expect(formatFormAmountValue(150, "income")).toBe(150);
    expect(formatFormAmountValue(150, "expense")).toBe(-150);
    expect(formatFormAmountValue(150, "custom", "income")).toBe(150);
    expect(formatFormAmountValue(150, "custom", "expense")).toBe(-150);
  });

  it("ignores the sign the user typed", () => {
    expect(formatFormAmountValue(-150, "income")).toBe(150);
    expect(formatFormAmountValue(-150, "expense")).toBe(-150);
  });

  it("accepts the amount as text and keeps decimals", () => {
    expect(formatFormAmountValue("12.75", "expense")).toBe(-12.75);
    expect(formatFormAmountValue("12.75", "income")).toBe(12.75);
  });
});
