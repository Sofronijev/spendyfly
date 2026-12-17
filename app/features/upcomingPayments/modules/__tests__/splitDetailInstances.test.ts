import { splitDetailInstances } from "app/features/upcomingPayments/modules/splitDetailInstances";
import { makeUpcomingInstanceRow } from "tests/shared/fixtures";

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-12-17T10:00:00"));
});

afterEach(() => {
  jest.useRealTimers();
});

const missed = makeUpcomingInstanceRow({ id: 1, dueDate: "2026-12-10T12:00:00+01:00" });
const future = makeUpcomingInstanceRow({ id: 2, dueDate: "2026-12-24T12:00:00+01:00" });
const later = makeUpcomingInstanceRow({ id: 3, dueDate: "2026-12-31T12:00:00+01:00" });
const paid = makeUpcomingInstanceRow({ id: 4, dueDate: "2026-12-03T12:00:00+01:00", status: "paid" });

describe("splitDetailInstances", () => {
  it("picks a missed pending instance as next due over a future one", () => {
    const { next } = splitDetailInstances([later, future, missed, paid]);
    expect(next?.id).toBe(missed.id);
  });

  it("picks the earliest pending instance when the input is unsorted", () => {
    const { next } = splitDetailInstances([later, paid, future]);
    expect(next?.id).toBe(future.id);
  });

  it("keeps the next due instance out of history", () => {
    const olderMissed = makeUpcomingInstanceRow({ id: 5, dueDate: "2026-11-10T12:00:00+01:00" });
    const { next, history } = splitDetailInstances([future, missed, olderMissed, paid]);
    expect(next?.id).toBe(olderMissed.id);
    expect(history.map((row) => row.id)).toEqual([missed.id, paid.id]);
  });

  it("leaves future pending instances out of history", () => {
    const { history } = splitDetailInstances([later, future, paid]);
    expect(history.map((row) => row.id)).toEqual([paid.id]);
  });

  it("lists later instances not yet due as upcoming, earliest first", () => {
    const { next, upcoming } = splitDetailInstances([later, paid, future, missed]);
    expect(next?.id).toBe(missed.id);
    expect(upcoming.map((row) => row.id)).toEqual([future.id, later.id]);
  });

  it("keeps the next due instance out of upcoming", () => {
    const { next, upcoming } = splitDetailInstances([later, future]);
    expect(next?.id).toBe(future.id);
    expect(upcoming.map((row) => row.id)).toEqual([later.id]);
  });

  it("keeps every missed instance in history when the payment is archived", () => {
    const { next, upcoming, history } = splitDetailInstances([later, future, missed, paid], {
      isArchived: true,
    });
    expect(next).toBeUndefined();
    expect(upcoming).toEqual([]);
    expect(history.map((row) => row.id)).toEqual([missed.id, paid.id]);
  });

  it("has no next due when nothing is pending", () => {
    const canceled = makeUpcomingInstanceRow({ id: 6, status: "canceled" });
    const { next, history } = splitDetailInstances([paid, canceled]);
    expect(next).toBeUndefined();
    expect(history.map((row) => row.id)).toEqual([paid.id, canceled.id]);
  });
});
