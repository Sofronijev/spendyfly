import {
  getTodayIsoThreshold,
  isCompleted,
  isInstanceDueToday,
  isInstanceMissed,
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

describe("isCompleted", () => {
  const today = "2026-12-07T00:00:00+01:00";

  it("is completed once the end date has come and nothing is left to pay", () => {
    expect(isCompleted({ endDate: "2026-12-07T00:00:00+01:00", pendingCount: 0 }, today)).toBe(true);
    expect(isCompleted({ endDate: "2026-06-01T00:00:00+02:00", pendingCount: 0 }, today)).toBe(true);
  });

  it("is not completed while a payment is still pending", () => {
    expect(isCompleted({ endDate: "2026-06-01T00:00:00+02:00", pendingCount: 1 }, today)).toBe(false);
  });

  it("is not completed before the end date or without one", () => {
    expect(isCompleted({ endDate: "2026-12-08T00:00:00+01:00", pendingCount: 0 }, today)).toBe(false);
    expect(isCompleted({ endDate: null, pendingCount: 0 }, today)).toBe(false);
  });
});
