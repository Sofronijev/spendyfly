import { computeVariableEstimates } from "app/features/upcomingPayments/modules/estimateVariableAmounts";
import {
  formatExpectedAmount,
  formatPaymentAmount,
  getInstanceAmount,
} from "app/features/upcomingPayments/modules/formatPaymentAmount";
import {
  getRecurrenceLabel,
  getUnitOptions,
} from "app/features/upcomingPayments/modules/recurrenceLabel";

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
    expect(estimates.get(1)).toEqual({ amount: 200, sampleCount: 3 });
    expect(estimates.get(2)).toEqual({ amount: 40, sampleCount: 1 });
  });

  it("skips instances with no linked transactions", () => {
    const estimates = computeVariableEstimates([
      { upcomingPaymentId: 1, paidTotal: null },
      { upcomingPaymentId: 1, paidTotal: -50 },
      { upcomingPaymentId: 3, paidTotal: null },
    ]);
    expect(estimates.get(1)).toEqual({ amount: 50, sampleCount: 1 });
    expect(estimates.has(3)).toBe(false);
  });

  it("uses the size of the amount, not its sign", () => {
    expect(computeVariableEstimates([{ upcomingPaymentId: 1, paidTotal: 80 }]).get(1)?.amount).toBe(80);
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
  });
});

describe("formatExpectedAmount", () => {
  const opts = { delimiter: ".", decimal: ",", currency: "€" };

  it("prefers the set amount over an estimate", () => {
    expect(formatExpectedAmount(10, 99, opts)).toEqual({ text: "10,00 €", isEstimate: false });
  });

  it("marks an estimate with ~", () => {
    expect(formatExpectedAmount(null, 1106, opts)).toEqual({
      text: "~1.106,00 €",
      isEstimate: true,
    });
  });

  it("says the amount varies when there is nothing to estimate from", () => {
    expect(formatExpectedAmount(null, null, opts)).toEqual({ text: "Unknown", isEstimate: true });
  });
});

describe("getInstanceAmount", () => {
  const row = { status: "pending", expectedAmount: null, transactionAmount: null };

  it("shows no amount for a skipped instance", () => {
    expect(getInstanceAmount({ ...row, status: "canceled", expectedAmount: 50 }, 40)).toEqual({
      amount: null,
      isEstimate: false,
    });
  });

  it("shows the paid amount as a positive number", () => {
    expect(
      getInstanceAmount({ ...row, status: "paid", expectedAmount: 50, transactionAmount: -45 }, 40),
    ).toEqual({ amount: 45, isEstimate: false });
  });

  it("estimates only unpaid instances without a set amount", () => {
    expect(getInstanceAmount(row, 40)).toEqual({ amount: 40, isEstimate: true });
    expect(getInstanceAmount({ ...row, expectedAmount: 50 }, 40)).toEqual({
      amount: 50,
      isEstimate: false,
    });
    expect(getInstanceAmount({ ...row, status: "paidOther" }, 40)).toEqual({
      amount: null,
      isEstimate: false,
    });
    expect(getInstanceAmount(row, null)).toEqual({ amount: null, isEstimate: false });
  });
});

describe("getUnitOptions", () => {
  it("matches the unit labels to the number and keeps the stored values", () => {
    expect(getUnitOptions(1)).toEqual([
      { value: "day", label: "Day" },
      { value: "week", label: "Week" },
      { value: "month", label: "Month" },
    ]);
    expect(getUnitOptions(3).map(({ label }) => label)).toEqual(["Days", "Weeks", "Months"]);
  });

  it("follows the placeholder of 1 while the input is empty", () => {
    expect(getUnitOptions(null)[0].label).toBe("Day");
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
