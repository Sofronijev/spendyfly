import {
  countMissedAndDue,
  formatForecast,
} from "app/features/upcomingPayments/modules/upcomingSummary";
import { makeUpcomingSectionRow } from "tests/shared/fixtures";

const separators = { delimiter: ".", decimal: "," };

afterEach(() => {
  jest.useRealTimers();
});

describe("countMissedAndDue", () => {
  it("splits pending rows into missed (before today) and due", () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-12-17T10:00:00"));
    const counts = countMissedAndDue([
      makeUpcomingSectionRow({ dueDate: "2026-11-20T12:00:00+01:00" }),
      makeUpcomingSectionRow({ dueDate: "2026-12-16T12:00:00+01:00" }),
      makeUpcomingSectionRow({ dueDate: "2026-12-17T12:00:00+01:00" }),
      makeUpcomingSectionRow({ dueDate: "2026-12-28T12:00:00+01:00" }),
    ]);
    expect(counts).toEqual({ missed: 2, due: 2 });
  });

  it("is zero for no rows", () => {
    expect(countMissedAndDue([])).toEqual({ missed: 0, due: 0 });
  });
});

describe("formatForecast", () => {
  it("returns null for no rows", () => {
    expect(formatForecast([], separators)).toBeNull();
  });

  it("sums fixed amounts per currency", () => {
    const text = formatForecast(
      [
        makeUpcomingSectionRow({ expectedAmount: 1000, currencySymbol: "€" }),
        makeUpcomingSectionRow({ expectedAmount: 250.5, currencySymbol: "€" }),
        makeUpcomingSectionRow({ expectedAmount: 20, currencySymbol: "$" }),
      ],
      separators,
    );
    expect(text).toBe("1.250,50 € · 20,00 $");
  });

  it("marks a currency as estimated when any of its amounts is estimated", () => {
    const text = formatForecast(
      [
        makeUpcomingSectionRow({ expectedAmount: 100, currencySymbol: "€" }),
        makeUpcomingSectionRow({ estimatedAmount: 40, currencySymbol: "€" }),
        makeUpcomingSectionRow({ expectedAmount: 10, currencySymbol: "$" }),
      ],
      separators,
    );
    expect(text).toBe("~140,00 € · 10,00 $");
  });

  it("falls back to the currency code, then to no currency", () => {
    const text = formatForecast(
      [
        makeUpcomingSectionRow({ expectedAmount: 5, currencyCode: "RSD" }),
        makeUpcomingSectionRow({ expectedAmount: 7 }),
      ],
      separators,
    );
    expect(text).toBe("5,00 RSD · 7,00");
  });

  it("counts variable payments with no estimate", () => {
    expect(
      formatForecast(
        [
          makeUpcomingSectionRow({ expectedAmount: 30, currencySymbol: "€" }),
          makeUpcomingSectionRow(),
          makeUpcomingSectionRow(),
        ],
        separators,
      ),
    ).toBe("30,00 € + 2 variable");
    expect(formatForecast([makeUpcomingSectionRow()], separators)).toBe("1 variable");
  });
});
