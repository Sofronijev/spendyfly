import {
  appendDecimal,
  appendDigit,
  appendOperator,
  evaluateAmountInput,
} from "modules/calculator";

describe("evaluateAmountInput", () => {
  it("parses a plain number with either decimal separator", () => {
    expect(evaluateAmountInput("150", ",")).toEqual({ amount: 150 });
    expect(evaluateAmountInput("12,5", ",")).toEqual({ amount: 12.5 });
    expect(evaluateAmountInput("12.5", ".")).toEqual({ amount: 12.5 });
  });

  it("respects operator precedence", () => {
    expect(evaluateAmountInput("2+3*4", ",")).toEqual({ amount: 14 });
    expect(evaluateAmountInput("10-4/2", ",")).toEqual({ amount: 8 });
  });

  it("calculates with decimals", () => {
    expect(evaluateAmountInput("10,5*2", ",")).toEqual({ amount: 21 });
    expect(evaluateAmountInput("0,1+0,2", ",")).toEqual({ amount: expect.closeTo(0.3) });
  });

  it("ignores a trailing operator", () => {
    expect(evaluateAmountInput("5+", ",")).toEqual({ amount: 5 });
    expect(evaluateAmountInput("12,5*", ",")).toEqual({ amount: 12.5 });
  });

  it("handles a leading minus", () => {
    expect(evaluateAmountInput("-5+10", ",")).toEqual({ amount: 5 });
  });

  it("returns 0 for an empty input, which the keyboard shows as 0", () => {
    expect(evaluateAmountInput("", ",")).toEqual({ amount: 0 });
    expect(evaluateAmountInput("-", ",")).toEqual({ amount: 0 });
  });

  it("reads a number without a leading zero", () => {
    expect(evaluateAmountInput("5+,4", ",")).toEqual({ amount: 5.4 });
    expect(evaluateAmountInput("-,5", ",")).toEqual({ amount: -0.5 });
  });

  it("returns an error instead of throwing for an expression it can't evaluate", () => {
    expect(evaluateAmountInput("*5", ",")).toEqual({ error: "invalid" });
    expect(evaluateAmountInput("/5", ",")).toEqual({ error: "invalid" });
    expect(evaluateAmountInput("5+,", ",")).toEqual({ error: "invalid" });
    expect(evaluateAmountInput("-,", ",")).toEqual({ error: "invalid" });
  });

  it("returns an error when dividing by zero", () => {
    expect(evaluateAmountInput("5/0", ",")).toEqual({ error: "divideByZero" });
    expect(evaluateAmountInput("-5/0", ",")).toEqual({ error: "divideByZero" });
    expect(evaluateAmountInput("0/0", ",")).toEqual({ error: "divideByZero" });
    expect(evaluateAmountInput("5/0+3", ",")).toEqual({ error: "divideByZero" });
  });

  it("allows amounts up to 999 999 999 999,99 either way", () => {
    expect(evaluateAmountInput("999999999999,99", ",")).toEqual({ amount: 999999999999.99 });
    expect(evaluateAmountInput("-999999999999,99", ",")).toEqual({ amount: -999999999999.99 });
    expect(evaluateAmountInput("999999999999,99+0,01", ",")).toEqual({ error: "tooLarge" });
    expect(evaluateAmountInput("999999999999*10", ",")).toEqual({ error: "tooLarge" });
    expect(evaluateAmountInput("-999999999999*10", ",")).toEqual({ error: "tooLarge" });
  });
});

describe("appendDigit", () => {
  it("appends a digit", () => {
    expect(appendDigit("", "5", ",")).toBe("5");
    expect(appendDigit("12", "3", ",")).toBe("123");
    expect(appendDigit("12+", "3", ",")).toBe("12+3");
  });

  it("allows at most two decimals", () => {
    expect(appendDigit("12,3", "4", ",")).toBe("12,34");
    expect(appendDigit("12,34", "5", ",")).toBe("12,34");
    expect(appendDigit("12.34", "5", ".")).toBe("12.34");
  });

  it("allows at most 12 digits before the decimal separator", () => {
    expect(appendDigit("99999999999", "9", ",")).toBe("999999999999");
    expect(appendDigit("999999999999", "9", ",")).toBe("999999999999");
    expect(appendDigit("-999999999999", "9", ",")).toBe("-999999999999");
    expect(appendDigit("999999999999,", "9", ",")).toBe("999999999999,9");
  });

  it("limits each number of an expression on its own", () => {
    expect(appendDigit("999999999999+", "9", ",")).toBe("999999999999+9");
    expect(appendDigit("1,25*3,5", "7", ",")).toBe("1,25*3,57");
  });
});

describe("appendDecimal", () => {
  it("adds the separator to the current number", () => {
    expect(appendDecimal("12", ",")).toBe("12,");
    expect(appendDecimal("5+3", ",")).toBe("5+3,");
    expect(appendDecimal("12", ".")).toBe("12.");
  });

  it("starts an empty input with 0,", () => {
    expect(appendDecimal("", ",")).toBe("0,");
  });

  it("adds the separator after an operator without a zero, like a phone calculator", () => {
    expect(appendDecimal("-", ",")).toBe("-,");
    expect(appendDecimal("5+", ",")).toBe("5+,");
  });

  it("allows one separator per number", () => {
    expect(appendDecimal("12,5", ",")).toBe("12,5");
    expect(appendDecimal("1,5+2,", ",")).toBe("1,5+2,");
    expect(appendDecimal("1,5+2", ",")).toBe("1,5+2,");
  });
});

describe("appendOperator", () => {
  it("starts an empty input only with a minus", () => {
    expect(appendOperator("", "-")).toBe("-");
    expect(appendOperator("", "+")).toBe("");
    expect(appendOperator("", "*")).toBe("");
  });

  it("keeps a lone minus, so the input can't start with * or /", () => {
    expect(appendOperator("-", "*")).toBe("-");
    expect(appendOperator("-", "/")).toBe("-");
    expect(appendOperator("-", "-")).toBe("-");
  });

  it("removes a lone minus with a plus, to switch back to a positive amount", () => {
    expect(appendOperator("-", "+")).toBe("");
  });

  it("replaces a trailing operator", () => {
    expect(appendOperator("5+", "*")).toBe("5*");
    expect(appendOperator("12,5/", "-")).toBe("12,5-");
  });

  it("appends an operator after a number", () => {
    expect(appendOperator("5", "+")).toBe("5+");
    expect(appendOperator("-5", "/")).toBe("-5/");
  });
});
