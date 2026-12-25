import { CUSTOM_INTERVAL_UNIT_VALUES, RECURRENCE_VALUES } from "db/schema";
import { recurrenceStrings } from "constants/strings";
import { CustomIntervalUnit, Recurrence } from "./types";

export const RECURRENCE_OPTIONS: { value: Recurrence; label: string }[] = RECURRENCE_VALUES.map(
  (value) => ({ value, label: recurrenceStrings.recurrence[value] }),
);

export const getUnitOptions = (
  customValue: number | null,
): { value: CustomIntervalUnit; label: string }[] =>
  CUSTOM_INTERVAL_UNIT_VALUES.map((value) => ({
    value,
    label: recurrenceStrings.unit[value](customValue || 1),
  }));

const isRecurrence = (value: string): value is Recurrence =>
  RECURRENCE_VALUES.some((recurrence) => recurrence === value);

export const getRecurrenceLabel = (
  recurrence: string,
  customValue: number | null,
  customUnit: CustomIntervalUnit | null,
) => {
  if (recurrence === "custom") {
    if (!customValue || !customUnit) return recurrenceStrings.recurrence.custom;
    return recurrenceStrings.everyInterval[customUnit](customValue);
  }
  return isRecurrence(recurrence) ? recurrenceStrings.recurrence[recurrence] : recurrence;
};
