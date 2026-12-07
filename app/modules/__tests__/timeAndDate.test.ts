import { dateAndTimeStrings } from "constants/strings";
import {
  dueDateShortLabel,
  formatBackupDate,
  formatDayString,
  relativeDaysLabel,
} from "modules/timeAndDate";

const setNow = (iso: string) => jest.setSystemTime(new Date(iso));

// Whole days between two calendar dates, counted without local time, as the expected value.
const calendarDays = (from: string, to: string) =>
  (Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10)) -
    Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10))) /
  86_400_000;

const pad = (value: number) => String(value).padStart(2, "0");
const localDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe("formatDayString", () => {
  beforeEach(() => setNow("2026-12-07T10:00:00"));

  it("names today and yesterday", () => {
    expect(formatDayString("2026-12-07T23:59:00")).toBe(dateAndTimeStrings.today);
    expect(formatDayString("2026-12-06T00:00:00")).toBe(dateAndTimeStrings.yesterday);
    expect(formatDayString("2026-12-06T23:59:00")).toBe(dateAndTimeStrings.yesterday);
  });

  it("shows the date for anything else", () => {
    expect(formatDayString("2026-12-05T23:59:00")).toBe("05 Dec");
    expect(formatDayString("2026-12-08T00:00:00")).toBe("08 Dec");
  });
});

describe("formatBackupDate", () => {
  beforeEach(() => setNow("2026-12-07T10:00:00"));

  it("names today and yesterday and keeps the time", () => {
    expect(formatBackupDate("2026-12-07T18:42:00")).toBe(`${dateAndTimeStrings.today}, 18:42`);
    expect(formatBackupDate("2026-12-06T09:05:00")).toBe(`${dateAndTimeStrings.yesterday}, 09:05`);
  });

  it("shows the full date for older backups", () => {
    expect(formatBackupDate("2026-10-04T09:15:00")).toBe("Sun, 04 Oct 2026, 09:15");
  });
});

describe("dueDateShortLabel", () => {
  beforeEach(() => setNow("2026-12-07T23:30:00"));

  it("uses relative words only for the day either side", () => {
    expect(dueDateShortLabel("2026-12-06T08:00:00+01:00")).toBe("Yesterday");
    expect(dueDateShortLabel("2026-12-07T00:00:00+01:00")).toBe("Today");
    expect(dueDateShortLabel("2026-12-08T23:59:00+01:00")).toBe("Tomorrow");
  });

  it("shows the date further away", () => {
    expect(dueDateShortLabel("2026-12-05T12:00:00+01:00")).toBe("5 Dec");
    expect(dueDateShortLabel("2026-12-09T00:00:00+01:00")).toBe("9 Dec");
  });
});

describe("relativeDaysLabel", () => {
  beforeEach(() => setNow("2026-12-07T08:00:00"));

  it("names the nearest days", () => {
    expect(relativeDaysLabel("2026-12-07T21:00:00+01:00")).toBe("Today");
    expect(relativeDaysLabel("2026-12-08T00:00:00+01:00")).toBe("Tomorrow");
    expect(relativeDaysLabel("2026-12-06T23:59:00+01:00")).toBe("Yesterday");
  });

  it("counts days in both directions", () => {
    expect(relativeDaysLabel("2026-12-12T10:00:00+01:00")).toBe("in 5 days");
    expect(relativeDaysLabel("2026-12-04T10:00:00+01:00")).toBe("3 days ago");
  });

  it("counts calendar days across the summer and winter time changes", () => {
    const expectedLabel = (diff: number) => {
      if (diff === 0) return "Today";
      if (diff === 1) return "Tomorrow";
      if (diff === -1) return "Yesterday";
      return diff > 0 ? `in ${diff} days` : `${-diff} days ago`;
    };

    // "Now" every 90 minutes around both 2026 changes, due dates up to 40 days either side.
    for (const changeDay of ["2026-03-29T00:00:00", "2026-10-25T00:00:00"]) {
      const start = new Date(changeDay).getTime() - 3 * 86_400_000;
      for (let n = 0; n < 6 * 16; n++) {
        const now = new Date(start + n * 90 * 60_000);
        jest.setSystemTime(now);
        for (let offset = -40; offset <= 40; offset++) {
          const due = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
          const iso = `${localDate(due)}T00:30:00`;
          expect(relativeDaysLabel(iso)).toBe(
            expectedLabel(calendarDays(localDate(now), localDate(due))),
          );
        }
      }
    }
  });
});
