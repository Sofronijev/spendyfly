import { computeVariableEstimates } from "app/features/upcomingPayments/modules/estimateVariableAmounts";
import {
  formatExpectedAmount,
  formatPaymentAmount,
} from "app/features/upcomingPayments/modules/formatPaymentAmount";
import { getRecurrenceLabel } from "app/features/upcomingPayments/modules/recurrenceLabel";

describe("computeVariableEstimates", () => {
  it("averages the three most recent paid amounts per payment", () => {
    // Rows come newest first.
    const estimates = computeVariableEstimates([
      { upcomingPaymentId: 1, paidTotal: -100 },
      { upcomingPaymentId: 2, paidTotal: -40 },
      { upcomingPaymentId: 1, paidTotal: -200 },
      { upcomingPaymentId: 1, paidTotal: -300 },
      { upcomingPaymentId: 1, paidTotal: -9000 },
    ]);
    expect(estimates.get(1)).toBe(200);
    expect(estimates.get(2)).toBe(40);
  });

  it("skips instances with no linked transactions", () => {
    const estimates = computeVariableEstimates([
      { upcomingPaymentId: 1, paidTotal: null },
      { upcomingPaymentId: 1, paidTotal: -50 },
      { upcomingPaymentId: 3, paidTotal: null },
    ]);
    expect(estimates.get(1)).toBe(50);
    expect(estimates.has(3)).toBe(false);
  });

  it("uses the size of the amount, not its sign", () => {
    expect(computeVariableEstimates([{ upcomingPaymentId: 1, paidTotal: 80 }]).get(1)).toBe(80);
  });
});

describe("formatPaymentAmount", () => {
  const opts = { delimiter: ".", decimal: "," };

  it("formats the amount with an optional currency", () => {
    expect(formatPaymentAmount(1234.5, opts)).toBe("1.234,50");
    expect(formatPaymentAmount(1234.5, { ...opts, currency: "€" })).toBe("1.234,50 €");
  });

  it("shows a placeholder for a missing amount, but not for zero", () => {
    expect(formatPaymentAmount(null, opts)).toBe("—");
    expect(formatPaymentAmount(undefined, { ...opts, nullLabel: "?" })).toBe("?");
    expect(formatPaymentAmount(0, opts)).toBe("0,00");
    expect(formatExpectedAmount(null, opts)).toBe("Variable");
  });
});

describe("getRecurrenceLabel", () => {
  it("names fixed recurrences", () => {
    expect(getRecurrenceLabel("none", null, null)).toBe("One-time");
    expect(getRecurrenceLabel("monthly", null, null)).toBe("Monthly");
  });

  it("describes custom intervals with singular and plural", () => {
    expect(getRecurrenceLabel("custom", 1, "week")).toBe("Every 1 week");
    expect(getRecurrenceLabel("custom", 3, "month")).toBe("Every 3 months");
    expect(getRecurrenceLabel("custom", null, "day")).toBe("Custom");
  });
});
