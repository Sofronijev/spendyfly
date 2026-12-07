import { addDays, formatISO } from "date-fns";
import { computeTotalCount } from "app/features/upcomingPayments/modules/computeTotalCount";
import { getNextDueDate } from "modules/upcomingPayments/upcomingPaymentRecurrence";

type Input = Parameters<typeof computeTotalCount>[0];

const input = (
  recurrence: Input["recurrence"],
  firstDueDate: string,
  endDate: string | null,
  extra: Partial<Input> = {},
): Input => ({
  recurrence,
  firstDueDate,
  endDate,
  customIntervalValue: null,
  customIntervalUnit: null,
  ...extra,
});

// Due dates the app actually creates for this schedule, up to `until`.
const generateDueDates = (row: Input, until: Date) => {
  const dates = [new Date(row.firstDueDate)];
  let current = row.firstDueDate;
  for (let next = getNextDueDate(row, current); next; next = getNextDueDate(row, current)) {
    if (new Date(next) > until) break;
    dates.push(new Date(next));
    current = next;
  }
  return dates;
};

describe("computeTotalCount", () => {
  describe("regressions", () => {
    it("counts the payment on the end date when the first date has a time of day", () => {
      const row = input("monthly", "2026-01-15T14:30:00+01:00", "2026-03-15T00:00:00+01:00");
      expect(computeTotalCount(row)).toBe(3);
    });

    it("monthly does not count a month whose day has not been reached", () => {
      expect(computeTotalCount(input("monthly", "2026-01-15", "2026-03-10"))).toBe(2);
      expect(computeTotalCount(input("monthly", "2026-01-31", "2026-02-15"))).toBe(1);
    });

    it("yearly does not count a year whose day has not been reached", () => {
      expect(computeTotalCount(input("yearly", "2026-06-01", "2027-01-01"))).toBe(1);
    });

    it("custom months do not count a period whose day has not been reached", () => {
      const row = input("custom", "2026-01-20", "2026-05-10", {
        customIntervalValue: 2,
        customIntervalUnit: "month",
      });
      expect(computeTotalCount(row)).toBe(2);
    });
  });

  it("counts both the first and the end date", () => {
    expect(computeTotalCount(input("monthly", "2026-01-15", "2026-03-15"))).toBe(3);
    expect(computeTotalCount(input("daily", "2026-01-01", "2026-01-10"))).toBe(10);
  });

  it("weekly counts only full weeks", () => {
    expect(computeTotalCount(input("weekly", "2026-01-01", "2026-01-15"))).toBe(3);
    expect(computeTotalCount(input("weekly", "2026-01-01", "2026-01-14"))).toBe(2);
  });

  it("returns null without an end date", () => {
    expect(computeTotalCount(input("monthly", "2026-01-15", null))).toBeNull();
  });

  it("returns 0 when the end date is before the first date", () => {
    expect(computeTotalCount(input("monthly", "2026-03-15", "2026-01-15"))).toBe(0);
  });

  it("one-time payment counts as 1", () => {
    expect(computeTotalCount(input("none", "2026-01-15", "2026-12-31"))).toBe(1);
  });

  it("custom without a valid interval returns null", () => {
    expect(computeTotalCount(input("custom", "2026-01-15", "2026-12-31"))).toBeNull();
  });

  it("always matches the number of instances the app creates", () => {
    const rules: Partial<Input>[] = [
      { recurrence: "weekly" },
      { recurrence: "monthly" },
      { recurrence: "yearly" },
      { recurrence: "custom", customIntervalValue: 3, customIntervalUnit: "day" },
      { recurrence: "custom", customIntervalValue: 2, customIntervalUnit: "week" },
      { recurrence: "custom", customIntervalValue: 2, customIntervalUnit: "month" },
    ];
    // Month ends are where the bugs were; 2024 is a leap year.
    const startDays = [1, 15, 28, 29, 30, 31];

    for (let month = 0; month < 12; month++) {
      for (const day of startDays) {
        const start = new Date(2024, month, day);
        if (start.getMonth() !== month) continue;

        for (const ruleFields of rules) {
          // Yearly needs more than a year to reach its second date.
          const maxOffset = ruleFields.recurrence === "yearly" ? 400 : 120;
          const dueDates = generateDueDates(
            input("monthly", formatISO(start), null, ruleFields),
            addDays(start, maxOffset),
          );

          for (let offset = 0; offset <= maxOffset; offset++) {
            const end = addDays(start, offset);
            const row = input("monthly", formatISO(start), formatISO(end), ruleFields);
            const expected = dueDates.filter((date) => date <= end).length;
            if (computeTotalCount(row) !== expected) {
              throw new Error(
                `Expected ${expected} for ${JSON.stringify(row)}, got ${computeTotalCount(row)}`,
              );
            }
          }
        }
      }
    }
  });
});
