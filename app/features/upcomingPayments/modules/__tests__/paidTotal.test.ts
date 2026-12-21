import { formatPaidTotal } from "app/features/upcomingPayments/modules/paidTotal";
import { makeUpcomingInstanceRow } from "tests/shared/fixtures";

const separators = { delimiter: ".", decimal: "," };

describe("formatPaidTotal", () => {
  it("returns null when nothing is paid", () => {
    const rows = [
      makeUpcomingInstanceRow({ status: "pending", expectedAmount: 50 }),
      makeUpcomingInstanceRow({ status: "canceled", expectedAmount: 50 }),
    ];
    expect(formatPaidTotal(rows, "€", separators)).toBeNull();
  });

  it("sums paid transactions per wallet currency", () => {
    const rows = [
      makeUpcomingInstanceRow({ status: "paid", transactionAmount: -1000, paidCurrencySymbol: "€" }),
      makeUpcomingInstanceRow({ status: "paid", transactionAmount: -500, paidCurrencySymbol: "€" }),
      makeUpcomingInstanceRow({ status: "paid", transactionAmount: -3000, paidCurrencyCode: "RSD" }),
    ];
    expect(formatPaidTotal(rows, "€", separators)).toEqual({
      total: "Total paid: 1.500,00 € · 3.000,00 RSD",
      elsewhere: null,
    });
  });

  it("includes paid elsewhere at its expected amount and says how much it was", () => {
    const rows = [
      makeUpcomingInstanceRow({ status: "paid", transactionAmount: -1000, paidCurrencySymbol: "€" }),
      makeUpcomingInstanceRow({ status: "paidOther", expectedAmount: 250 }),
    ];
    expect(formatPaidTotal(rows, "€", separators)).toEqual({
      total: "Total paid: 1.250,00 €",
      elsewhere: "incl. 250,00 € elsewhere",
    });
  });

  it("counts paid elsewhere without an amount instead of guessing one", () => {
    const rows = [makeUpcomingInstanceRow({ status: "paidOther", expectedAmount: null })];
    expect(formatPaidTotal(rows, "€", separators)).toEqual({
      total: "Total paid: 0,00 €",
      elsewhere: "1 elsewhere, no amount",
    });
  });
});
