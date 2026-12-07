import { parseISO } from "date-fns";
import { countOccurrences, parseEndDate } from "modules/upcomingPayments/upcomingPaymentRecurrence";
import { CustomIntervalUnit, Recurrence } from "./types";

type TotalCountInput = {
  firstDueDate: string;
  endDate: string | null;
  recurrence: Recurrence;
  customIntervalValue: number | null;
  customIntervalUnit: CustomIntervalUnit | null;
};

export const computeTotalCount = (row: TotalCountInput): number | null => {
  if (!row.endDate) return null;
  if (parseISO(row.firstDueDate) > parseEndDate(row.endDate)) return 0;
  if (row.recurrence === "none") return 1;
  return countOccurrences(row, row.endDate);
};
