import { evaluate } from "mathjs";

const operators = ["+", "-", "*", "/"];

// Turns the numeric keyboard input (e.g. "12,5+3*2") into a number; a trailing operator is ignored.
export const evaluateAmountInput = (input: string, decimalSeparator: string) => {
  let expression = input.replaceAll(decimalSeparator, ".");

  if (operators.includes(expression.slice(-1))) {
    expression = expression.slice(0, -1);
  }

  return Number(evaluate(expression));
};
