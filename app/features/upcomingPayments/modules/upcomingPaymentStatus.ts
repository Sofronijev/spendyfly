import { startOfDay } from "date-fns";
import { formatIsoDate } from "modules/timeAndDate";

export const getTodayIsoThreshold = () => formatIsoDate(startOfDay(new Date()));

type MissedInput = {
  status: string;
  dueDate: string;
};

export const isInstanceMissed = ({ status, dueDate }: MissedInput) =>
  status === "pending" && dueDate < getTodayIsoThreshold();

export const isCompleted = (
  row: { endDate: string | null; pendingCount: number },
  todayIso: string,
): boolean => row.endDate != null && row.endDate <= todayIso && row.pendingCount === 0;
