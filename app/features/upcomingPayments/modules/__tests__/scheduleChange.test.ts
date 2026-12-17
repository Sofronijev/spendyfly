import {
  hasScheduleChanged,
  scheduleChangeMessage,
} from "app/features/upcomingPayments/modules/scheduleChange";
import { formatIsoDate } from "modules/timeAndDate";
import { makeUpcomingPaymentDetail } from "tests/shared/fixtures";

const day = (year: number, month: number, date: number) =>
  formatIsoDate(new Date(year, month - 1, date));

// Monthly from Monday Jan 12, edited on Friday Dec 4
const today = day(2026, 12, 4);
const payment = makeUpcomingPaymentDetail({
  recurrence: "monthly",
  firstDueDate: day(2026, 1, 12),
  historyCount: 3,
  missedCount: 2,
});

describe("hasScheduleChanged", () => {
  it("ignores fields that are not being edited", () => {
    expect(hasScheduleChanged(payment, {})).toBe(false);
    expect(hasScheduleChanged(payment, { recurrence: "monthly" })).toBe(false);
  });

  it("sees a change in any schedule field", () => {
    expect(hasScheduleChanged(payment, { recurrence: "weekly" })).toBe(true);
    expect(hasScheduleChanged(payment, { endDate: day(2027, 6, 1) })).toBe(true);
    expect(hasScheduleChanged(payment, { endDate: null })).toBe(false);
  });
});

describe("scheduleChangeMessage", () => {
  it("names the next payment on the new schedule and the missed payments that stay", () => {
    expect(scheduleChangeMessage(payment, { ...payment, recurrence: "weekly" }, today)).toBe(
      "Next payment: Mon, 7 Dec. 2 missed payments stay as they are.",
    );
  });

  it("leaves out missed payments when there are none", () => {
    const noMissed = { ...payment, missedCount: 0 };
    expect(scheduleChangeMessage(noMissed, { ...noMissed, recurrence: "weekly" }, today)).toBe(
      "Next payment: Mon, 7 Dec.",
    );
  });

  it("says when the new schedule has no more payments", () => {
    const oneMissed = { ...payment, missedCount: 1 };
    expect(
      scheduleChangeMessage(oneMissed, { ...oneMissed, endDate: day(2026, 12, 1) }, today),
    ).toBe("No more payments on the new schedule. 1 missed payment stays as it is.");
  });

  it("asks nothing when the schedule stays the same", () => {
    expect(scheduleChangeMessage(payment, payment, today)).toBeNull();
  });

  it("ignores the start date, which is locked once there is history", () => {
    expect(scheduleChangeMessage(payment, { ...payment, firstDueDate: day(2026, 1, 13) }, today)).toBeNull();
  });

  it("asks nothing for a payment without history", () => {
    const fresh = { ...payment, historyCount: 0, missedCount: 0 };
    expect(scheduleChangeMessage(fresh, { ...fresh, recurrence: "weekly" }, today)).toBeNull();
  });
});
