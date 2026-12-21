import { isToday, parseISO, startOfDay } from "date-fns";
import { formatIsoDate } from "modules/timeAndDate";
import { upcomingPaymentStrings } from "constants/strings";
import { getNextDueDate } from "app/modules/upcomingPayments/upcomingPaymentRecurrence";

export const getTodayIsoThreshold = () => formatIsoDate(startOfDay(new Date()));

type MissedInput = {
  status: string;
  dueDate: string;
};

export const isInstanceMissed = ({ status, dueDate }: MissedInput) =>
  status === "pending" && dueDate < getTodayIsoThreshold();

// By day: a due date can carry the time of day the payment was created at
export const isInstanceDueToday = ({ status, dueDate }: MissedInput) =>
  status === "pending" && isToday(parseISO(dueDate));

type ScheduleRule = Parameters<typeof getNextDueDate>[0];

// Finished as soon as the last date is settled, even before the end date itself
export const isScheduleFinished = (
  rule: ScheduleRule,
  { pendingCount, lastDueDate }: { pendingCount: number; lastDueDate: string | null },
): boolean =>
  pendingCount === 0 && lastDueDate != null && getNextDueDate(rule, lastDueDate) == null;

// paidCount includes paid elsewhere; a schedule that was only skipped gets no celebration
export const getScheduleEndMessage = (paidCount: number) =>
  paidCount > 0
    ? {
        title: upcomingPaymentStrings.allPaidOff,
        subtitle: upcomingPaymentStrings.allPaidOffSubtitle,
      }
    : {
        title: upcomingPaymentStrings.scheduleEnded,
        subtitle: upcomingPaymentStrings.scheduleEndedSubtitle,
      };
