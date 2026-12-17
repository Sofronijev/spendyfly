import {
  getFirstDueDateOnOrAfter,
  getNextDueDate,
} from "modules/upcomingPayments/upcomingPaymentRecurrence";

type Rule = Parameters<typeof getNextDueDate>[0];

const rule = (
  recurrence: Rule["recurrence"],
  firstDueDate: string,
  extra: Partial<Rule> = {},
): Rule & { firstDueDate: string } => ({
  recurrence,
  firstDueDate,
  customIntervalValue: null,
  customIntervalUnit: null,
  endDate: null,
  ...extra,
});

// Follows the schedule the way the app does: each next date is computed from the previous one.
const schedule = (r: ReturnType<typeof rule>, count: number) => {
  const dates: string[] = [];
  let current = r.firstDueDate;
  for (let i = 0; i < count; i++) {
    const next = getNextDueDate(r, current);
    if (!next) break;
    dates.push(next.slice(0, 10));
    current = next;
  }
  return dates;
};

describe("getNextDueDate", () => {
  describe("regressions", () => {
    it("keeps the payment on the end date when the first date has a time of day", () => {
      // New payments start at the current time, while the end date picker returns midnight.
      const r = rule("monthly", "2026-01-15T14:30:00+01:00", {
        endDate: "2026-03-15T00:00:00+01:00",
      });
      expect(schedule(r, 5)).toEqual(["2026-02-15", "2026-03-15"]);
    });

    it("monthly on the 31st returns to the 31st after a short month", () => {
      expect(schedule(rule("monthly", "2026-01-31"), 4)).toEqual([
        "2026-02-28",
        "2026-03-31",
        "2026-04-30",
        "2026-05-31",
      ]);
    });

    it("yearly on Feb 29 returns to Feb 29 in the next leap year", () => {
      expect(schedule(rule("yearly", "2024-02-29"), 4)).toEqual([
        "2025-02-28",
        "2026-02-28",
        "2027-02-28",
        "2028-02-29",
      ]);
    });

    it("custom every 2 months keeps the original day", () => {
      const r = rule("custom", "2026-08-31", { customIntervalValue: 2, customIntervalUnit: "month" });
      expect(schedule(r, 4)).toEqual(["2026-10-31", "2026-12-31", "2027-02-28", "2027-04-30"]);
    });

    it("a date that already drifted continues without a second payment in the same month", () => {
      expect(getNextDueDate(rule("monthly", "2026-01-31"), "2026-03-28")?.slice(0, 10)).toBe(
        "2026-04-30",
      );
    });
  });

  it("monthly on a regular day", () => {
    expect(schedule(rule("monthly", "2026-01-15"), 3)).toEqual([
      "2026-02-15",
      "2026-03-15",
      "2026-04-15",
    ]);
  });

  it("daily and weekly", () => {
    expect(schedule(rule("daily", "2026-12-30"), 3)).toEqual([
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(schedule(rule("weekly", "2026-12-24"), 2)).toEqual(["2026-12-31", "2027-01-07"]);
  });

  it("custom days and weeks", () => {
    const everyTenDays = rule("custom", "2026-01-25", {
      customIntervalValue: 10,
      customIntervalUnit: "day",
    });
    expect(schedule(everyTenDays, 2)).toEqual(["2026-02-04", "2026-02-14"]);

    const everyTwoWeeks = rule("custom", "2026-01-01", {
      customIntervalValue: 2,
      customIntervalUnit: "week",
    });
    expect(schedule(everyTwoWeeks, 2)).toEqual(["2026-01-15", "2026-01-29"]);
  });

  it("works across the daylight saving change", () => {
    expect(schedule(rule("daily", "2026-03-28"), 3)).toEqual([
      "2026-03-29",
      "2026-03-30",
      "2026-03-31",
    ]);
  });

  it("stops after the end date", () => {
    const r = rule("monthly", "2026-01-31", { endDate: "2026-03-30" });
    expect(schedule(r, 5)).toEqual(["2026-02-28"]);
  });

  it("includes a date that falls exactly on the end date", () => {
    const r = rule("monthly", "2026-01-15", { endDate: "2026-03-15" });
    expect(schedule(r, 5)).toEqual(["2026-02-15", "2026-03-15"]);
  });

  it("one-time payment has no next date", () => {
    expect(getNextDueDate(rule("none", "2026-01-15"), "2026-01-15")).toBeNull();
  });

  it("custom without a valid interval has no next date", () => {
    expect(getNextDueDate(rule("custom", "2026-01-15"), "2026-01-15")).toBeNull();
    expect(
      getNextDueDate(
        rule("custom", "2026-01-15", { customIntervalValue: 0, customIntervalUnit: "day" }),
        "2026-01-15",
      ),
    ).toBeNull();
  });
});

describe("getFirstDueDateOnOrAfter", () => {
  const firstFrom = (r: Rule, fromDate: string) =>
    getFirstDueDateOnOrAfter(r, fromDate)?.slice(0, 10) ?? null;

  it("takes the next date on the schedule, even when the day before it is closer", () => {
    // Weekly on Mondays, from a Sunday
    expect(firstFrom(rule("weekly", "2026-01-12"), "2026-12-06")).toBe("2026-12-07");
  });

  it("takes a date that falls exactly on the given day", () => {
    expect(firstFrom(rule("weekly", "2026-01-12"), "2026-12-07")).toBe("2026-12-07");
  });

  it("keeps the original day of a monthly schedule", () => {
    expect(firstFrom(rule("monthly", "2026-01-31"), "2026-04-01")).toBe("2026-04-30");
  });

  it("takes the first date when the schedule starts later", () => {
    expect(firstFrom(rule("weekly", "2027-01-12"), "2026-12-04")).toBe("2027-01-12");
  });

  it("has no date after the end date", () => {
    const r = rule("weekly", "2026-01-12", { endDate: "2026-12-01" });
    expect(firstFrom(r, "2026-12-04")).toBeNull();
  });

  it("one-time payment in the past has no date", () => {
    expect(firstFrom(rule("none", "2026-01-12"), "2026-12-04")).toBeNull();
  });
});
