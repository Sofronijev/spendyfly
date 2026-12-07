import { addDays, startOfDay, subDays } from "date-fns";
import { formatIsoDate } from "modules/timeAndDate";

// Bounds for the SQL filter on transactions.date, which SQLite compares as text.
// They must use the stored local format: UTC (toISOString) shifts them by the offset.
export const getBalanceHistoryRange = (days: number, now: Date) => {
  const todayStart = startOfDay(now);
  const startDate = subDays(todayStart, days - 1);

  return {
    startDate,
    start: formatIsoDate(startDate),
    end: formatIsoDate(addDays(todayStart, 1)),
  };
};
