import { evaluateAmountInput } from "modules/calculator";

describe("evaluateAmountInput", () => {
  it("parses a plain number with either decimal separator", () => {
    expect(evaluateAmountInput("150", ",")).toBe(150);
    expect(evaluateAmountInput("12,5", ",")).toBe(12.5);
    expect(evaluateAmountInput("12.5", ".")).toBe(12.5);
  });

  it("respects operator precedence", () => {
    expect(evaluateAmountInput("2+3*4", ",")).toBe(14);
    expect(evaluateAmountInput("10-4/2", ",")).toBe(8);
  });

  it("calculates with decimals", () => {
    expect(evaluateAmountInput("10,5*2", ",")).toBe(21);
    expect(evaluateAmountInput("0,1+0,2", ",")).toBeCloseTo(0.3);
  });

  it("ignores a trailing operator", () => {
    expect(evaluateAmountInput("5+", ",")).toBe(5);
    expect(evaluateAmountInput("12,5*", ",")).toBe(12.5);
  });

  it("handles a leading minus", () => {
    expect(evaluateAmountInput("-5+10", ",")).toBe(5);
  });
});
