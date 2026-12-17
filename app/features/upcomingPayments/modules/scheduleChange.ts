import type { UpcomingPayment } from "db";
import { upcomingPaymentStrings } from "constants/strings";
import { dueDateFormat, getFormattedDate } from "modules/timeAndDate";
import { getFirstDueDateOnOrAfter } from "modules/upcomingPayments/upcomingPaymentRecurrence";

const SCHEDULE_FIELDS = [
  "recurrence",
  "endDate",
  "firstDueDate",
  "customIntervalValue",
  "customIntervalUnit",
] as const;

type Schedule = Pick<UpcomingPayment, (typeof SCHEDULE_FIELDS)[number]>;

/** Fields left undefined are not being edited. */
export const hasScheduleChanged = (existing: Schedule, values: Partial<Schedule>) =>
  SCHEDULE_FIELDS.some((field) => values[field] !== undefined && values[field] !== existing[field]);

export const scheduleChangeMessage = (
  payment: Schedule & { historyCount: number; missedCount: number },
  values: Schedule,
  todayIso: string,
): string | null => {
  // The start date is locked once there is history, and the service ignores it.
  const next = { ...values, firstDueDate: payment.firstDueDate };
  if (payment.historyCount === 0 || !hasScheduleChanged(payment, next)) return null;

  const startDate = getFirstDueDateOnOrAfter(next, todayIso);
  const schedule = startDate
    ? upcomingPaymentStrings.nextPayment(getFormattedDate(startDate, dueDateFormat))
    : upcomingPaymentStrings.noMorePayments;
  const missed = payment.missedCount
    ? upcomingPaymentStrings.missedStay(payment.missedCount)
    : null;

  return missed ? `${schedule} ${missed}` : schedule;
};
