import { isToday, parseISO, startOfDay } from "date-fns";
import { formatIsoDate } from "modules/timeAndDate";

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

export const isCompleted = (
  row: { endDate: string | null; pendingCount: number },
  todayIso: string,
): boolean => row.endDate != null && row.endDate <= todayIso && row.pendingCount === 0;
