import { parseISO } from "date-fns";
import { countOccurrences, parseEndDate } from "modules/upcomingPayments/upcomingPaymentRecurrence";
import { CustomIntervalUnit, Recurrence } from "./types";

type TotalCountInput = {
  firstDueDate: string;
  endDate: string | null;
  recurrence: Recurrence;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
  instanceCount: number;
  canceledCount: number;
  lastDueDate: string | null;
};

// Existing instances plus the dates left on the current schedule: after a schedule
// change, the instances before it followed the old one. Canceled ones were not needed.
export const computeTotalCount = (row: TotalCountInput): number | null => {
  if (!row.endDate) return null;

  if (row.lastDueDate) {
    const kept = row.instanceCount - row.canceledCount;
    if (row.recurrence === "none") return kept;
    const untilEnd = countOccurrences(row, row.endDate);
    const untilLast = countOccurrences(row, row.lastDueDate);
    if (untilEnd == null || untilLast == null) return null;
    return kept + Math.max(0, untilEnd - untilLast);
  }

  if (parseISO(row.firstDueDate) > parseEndDate(row.endDate)) return 0;
  if (row.recurrence === "none") return 1;
  return countOccurrences(row, row.endDate);
};
