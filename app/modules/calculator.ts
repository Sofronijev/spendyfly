import { evaluate } from "mathjs";
import { MAX_AMOUNT } from "modules/numbers";

const operators = ["+", "-", "*", "/"];
const MAX_INTEGER_DIGITS = 12;
const MAX_DECIMALS = 2;

export type AmountInputError = "invalid" | "divideByZero" | "tooLarge";

// Turns the numeric keyboard input (e.g. "12,5+3*2") into a number; a trailing operator is ignored.
export const evaluateAmountInput = (
  input: string,
  decimalSeparator: string,
): { amount: number } | { error: AmountInputError } => {
  let expression = input.replaceAll(decimalSeparator, ".");

  if (operators.includes(expression.slice(-1))) {
    expression = expression.slice(0, -1);
  }

  if (!expression) return { amount: 0 };

  let result: number;
  try {
    result = Number(evaluate(expression));
  } catch {
    return { error: "invalid" };
  }

  // Typed numbers have at most 12 digits, so only dividing by zero gives Infinity or NaN
  if (!Number.isFinite(result)) return { error: "divideByZero" };
  if (Math.abs(result) > MAX_AMOUNT) return { error: "tooLarge" };
  return { amount: result };
};

export const appendDigit = (input: string, digit: string, decimalSeparator: string) => {
  const next = input + digit;
  const lastNumber = next.split(/[+\-*/]/).pop() ?? "";
  const [integerPart, decimalPart = ""] = lastNumber.split(decimalSeparator);

  if (integerPart.length > MAX_INTEGER_DIGITS || decimalPart.length > MAX_DECIMALS) {
    return input;
  }

  return next;
};

// Like a phone calculator "5+,4" is 5.4; "5+," alone can't be evaluated and Save shows an error.
export const appendDecimal = (input: string, decimalSeparator: string) => {
  const lastNumber = input.split(/[+\-*/]/).pop() ?? "";

  if (lastNumber.includes(decimalSeparator)) return input;
  if (!input) return `0${decimalSeparator}`;
  return input + decimalSeparator;
};

// Only a minus can start the input, so it never begins with * or /, which can't be evaluated.
export const appendOperator = (input: string, operator: string) => {
  if (operator === "-" && (!input || input === "-")) return "-";
  if (input === "-" && operator === "+") return "";
  if (!input || input === "-") return input;

  if (operators.includes(input.slice(-1))) {
    return input.slice(0, -1) + operator;
  }

  return input + operator;
};
