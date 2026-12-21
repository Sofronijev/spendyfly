import {
  getTodayIsoThreshold,
  getScheduleEndMessage,
  isInstanceDueToday,
  isInstanceMissed,
  isScheduleFinished,
} from "app/features/upcomingPayments/modules/upcomingPaymentStatus";

afterEach(() => {
  jest.useRealTimers();
});

const at = (iso: string) => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(iso));
};

describe("isInstanceMissed", () => {
  it("is missed only when pending and due before today", () => {
    at("2026-12-07T10:00:00");
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-12-06T23:59:00+01:00" })).toBe(true);
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-12-07T00:00:00+01:00" })).toBe(false);
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-12-07T23:59:00+01:00" })).toBe(false);
    expect(isInstanceMissed({ status: "paid", dueDate: "2026-11-01T00:00:00+01:00" })).toBe(false);
  });

  it("a payment due today is not missed late in the evening", () => {
    at("2026-12-07T23:59:00");
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-12-07T14:30:00+01:00" })).toBe(false);
  });

  it("compares correctly when the due date and today have different offsets", () => {
    at("2026-11-02T10:00:00");
    expect(getTodayIsoThreshold()).toBe("2026-11-02T00:00:00+01:00");
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-10-24T22:30:00+02:00" })).toBe(true);
    at("2026-10-24T10:00:00");
    expect(isInstanceMissed({ status: "pending", dueDate: "2026-11-02T00:00:00+01:00" })).toBe(false);
  });
});

describe("isInstanceDueToday", () => {
  it("is due today whatever the time of day it was created with", () => {
    at("2026-12-07T10:00:00");
    expect(isInstanceDueToday({ status: "pending", dueDate: "2026-12-07T00:00:00+01:00" })).toBe(true);
    expect(isInstanceDueToday({ status: "pending", dueDate: "2026-12-07T19:55:46+01:00" })).toBe(true);
  });

  it("is not due today on another day or once settled", () => {
    at("2026-12-07T10:00:00");
    expect(isInstanceDueToday({ status: "pending", dueDate: "2026-12-06T19:55:46+01:00" })).toBe(false);
    expect(isInstanceDueToday({ status: "pending", dueDate: "2026-12-08T00:00:00+01:00" })).toBe(false);
    expect(isInstanceDueToday({ status: "paid", dueDate: "2026-12-07T00:00:00+01:00" })).toBe(false);
  });
});

describe("isScheduleFinished", () => {
  const monthly: Parameters<typeof isScheduleFinished>[0] = {
    recurrence: "monthly",
    customIntervalValue: null,
    customIntervalUnit: null,
    firstDueDate: "2026-01-15T12:00:00+01:00",
    endDate: "2026-03-20T00:00:00+01:00",
  };
  const lastDueDate = "2026-03-15T12:00:00+01:00";

  it("is finished as soon as the last date before the end date is settled", () => {
    expect(isScheduleFinished(monthly, { pendingCount: 0, lastDueDate })).toBe(true);
  });

  it("is not finished while a date is left before the end date", () => {
    const summary = { pendingCount: 0, lastDueDate: "2026-02-15T12:00:00+01:00" };
    expect(isScheduleFinished(monthly, summary)).toBe(false);
    expect(isScheduleFinished({ ...monthly, endDate: null }, summary)).toBe(false);
  });

  it("is not finished while an instance is pending", () => {
    expect(isScheduleFinished(monthly, { pendingCount: 1, lastDueDate })).toBe(false);
  });

  it("is finished once a one-off payment is settled", () => {
    const oneOff: typeof monthly = { ...monthly, recurrence: "none", endDate: null };
    expect(isScheduleFinished(oneOff, { pendingCount: 0, lastDueDate })).toBe(true);
    expect(isScheduleFinished(oneOff, { pendingCount: 0, lastDueDate: null })).toBe(false);
  });
});

describe("getScheduleEndMessage", () => {
  it("celebrates only when something was paid", () => {
    expect(getScheduleEndMessage(2).title).toBe("All paid off!");
  });

  it("stays neutral when every payment was skipped", () => {
    expect(getScheduleEndMessage(0).title).toBe("Schedule ended");
  });
});
