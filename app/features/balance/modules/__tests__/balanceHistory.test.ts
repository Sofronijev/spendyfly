import { addMinutes } from "date-fns";
import { getBalanceHistoryRange } from "app/features/balance/modules/balanceHistory";
import { formatIsoDate } from "modules/timeAndDate";

type Range = ReturnType<typeof getBalanceHistoryRange>;

// Mirrors the SQL filters: SQLite compares the stored date text with the bounds as strings.
const stored = (date: Date) => formatIsoDate(date);
const isInPeriod = (date: Date, range: Range) =>
  stored(date) >= range.start && stored(date) < range.end;
const isBeforePeriod = (date: Date, range: Range) => stored(date) < range.start;

describe("getBalanceHistoryRange", () => {
  const winterNow = new Date(2026, 11, 7, 12, 0);
  const winterRange = getBalanceHistoryRange(30, winterNow);

  it("runs in the Europe/Belgrade time zone (use yarn test, not jest directly)", () => {
    expect(process.env.TZ).toBe("Europe/Belgrade");
  });

  it("starts the period on the first day at local midnight", () => {
    expect(winterRange.startDate).toEqual(new Date(2026, 10, 8));
  });

  describe("regressions", () => {
    it("a late transaction on the day before the period counts in the starting balance", () => {
      const lateEvening = new Date(2026, 10, 7, 23, 30);
      expect(isBeforePeriod(lateEvening, winterRange)).toBe(true);
      expect(isInPeriod(lateEvening, winterRange)).toBe(false);
    });

    it("a late transaction today is inside the period", () => {
      expect(isInPeriod(new Date(2026, 11, 7, 23, 30), winterRange)).toBe(true);
    });

    it("works in summer time, when the offset is two hours", () => {
      const summerRange = getBalanceHistoryRange(30, new Date(2026, 6, 15, 12, 0));
      expect(isBeforePeriod(new Date(2026, 5, 15, 22, 30), summerRange)).toBe(true);
      expect(isInPeriod(new Date(2026, 6, 15, 22, 30), summerRange)).toBe(true);
    });
  });

  it("includes the first minutes of the first day", () => {
    expect(isInPeriod(new Date(2026, 10, 8, 0, 30), winterRange)).toBe(true);
  });

  it("excludes tomorrow", () => {
    expect(isInPeriod(new Date(2026, 11, 8, 0, 30), winterRange)).toBe(false);
  });

  it("text comparison matches real time for every half hour around the period", () => {
    // Range crosses the switch from summer to winter time (Oct 25, 2026).
    const range = getBalanceHistoryRange(30, new Date(2026, 10, 10, 12, 0));
    const tomorrow = new Date(2026, 10, 11);

    for (let date = new Date(2026, 9, 1); date < new Date(2026, 10, 12); date = addMinutes(date, 30)) {
      const shouldBeBefore = date < range.startDate;
      const shouldBeInPeriod = !shouldBeBefore && date < tomorrow;
      if (isBeforePeriod(date, range) !== shouldBeBefore || isInPeriod(date, range) !== shouldBeInPeriod) {
        throw new Error(`Wrong period for ${stored(date)}`);
      }
    }
  });
});
