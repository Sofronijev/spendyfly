import {
  countSummary,
  formatForecast,
} from "app/features/upcomingPayments/modules/upcomingSummary";
import { makeUpcomingMonthRow } from "tests/shared/fixtures";

const separators = { delimiter: ".", decimal: "," };

afterEach(() => {
  jest.useRealTimers();
});

describe("countSummary", () => {
  it("splits pending rows into missed (before today) and due", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-17T10:00:00"));
    const counts = countSummary([
      makeUpcomingMonthRow({ dueDate: "2026-11-20T12:00:00+01:00" }),
      makeUpcomingMonthRow({ dueDate: "2026-12-16T12:00:00+01:00" }),
      makeUpcomingMonthRow({ dueDate: "2026-12-17T12:00:00+01:00" }),
      makeUpcomingMonthRow({ dueDate: "2026-12-28T12:00:00+01:00" }),
    ]);
    expect(counts).toEqual({ missed: 2, due: 2, needsReview: 0 });
  });

  it("counts a payment that needs review once, not as missed or due", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-17T10:00:00"));
    const stale = { upcomingPaymentId: 2, staleSince: "2026-12-01T00:00:00.000Z" };
    const counts = countSummary([
      makeUpcomingMonthRow({ dueDate: "2026-11-20T12:00:00+01:00" }),
      makeUpcomingMonthRow({ ...stale, dueDate: "2026-11-25T12:00:00+01:00" }),
      makeUpcomingMonthRow({ ...stale, dueDate: "2026-12-25T12:00:00+01:00" }),
    ]);
    expect(counts).toEqual({ missed: 1, due: 0, needsReview: 1 });
  });

  it("is zero for no rows", () => {
    expect(countSummary([])).toEqual({ missed: 0, due: 0, needsReview: 0 });
  });
});

describe("formatForecast", () => {
  it("returns null for no rows", () => {
    expect(formatForecast([], separators)).toBeNull();
  });

  it("sums fixed amounts per currency", () => {
    const text = formatForecast(
      [
        makeUpcomingMonthRow({ expectedAmount: 1000, currencySymbol: "€" }),
        makeUpcomingMonthRow({ expectedAmount: 250.5, currencySymbol: "€" }),
        makeUpcomingMonthRow({ expectedAmount: 20, currencySymbol: "$" }),
      ],
      separators,
    );
    expect(text).toEqual({ text: "1.250,50 € · 20,00 $", isEstimated: false });
  });

  it("marks a currency as estimated when any of its amounts is estimated", () => {
    const text = formatForecast(
      [
        makeUpcomingMonthRow({ expectedAmount: 100, currencySymbol: "€" }),
        makeUpcomingMonthRow({ estimatedAmount: 40, currencySymbol: "€" }),
        makeUpcomingMonthRow({ expectedAmount: 10, currencySymbol: "$" }),
      ],
      separators,
    );
    expect(text).toEqual({ text: "~140,00 € · 10,00 $", isEstimated: true });
  });

  it("falls back to the currency code, then to no currency", () => {
    const text = formatForecast(
      [
        makeUpcomingMonthRow({ expectedAmount: 5, currencyCode: "RSD" }),
        makeUpcomingMonthRow({ expectedAmount: 7 }),
      ],
      separators,
    );
    expect(text?.text).toBe("5,00 RSD · 7,00");
  });

  it("leaves out payments that need review", () => {
    const text = formatForecast(
      [
        makeUpcomingMonthRow({ expectedAmount: 30, currencySymbol: "€" }),
        makeUpcomingMonthRow({
          expectedAmount: 50,
          currencySymbol: "€",
          staleSince: "2026-12-01T00:00:00.000Z",
        }),
      ],
      separators,
    );
    expect(text?.text).toBe("30,00 €");
  });

  it("counts variable payments with no estimate", () => {
    expect(
      formatForecast(
        [
          makeUpcomingMonthRow({ expectedAmount: 30, currencySymbol: "€" }),
          makeUpcomingMonthRow(),
          makeUpcomingMonthRow(),
        ],
        separators,
      ),
    ).toEqual({ text: "30,00 € + 2 unknown", isEstimated: false });
    expect(formatForecast([makeUpcomingMonthRow()], separators)?.text).toBe("1 unknown");
  });
});
