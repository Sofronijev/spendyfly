import { CUSTOM_INTERVAL_UNIT_VALUES, RECURRENCE_VALUES } from "db/schema";
import { t } from "app/i18n";
import { CustomIntervalUnit, Recurrence } from "./types";

export const RECURRENCE_OPTIONS: { value: Recurrence; label: string }[] = RECURRENCE_VALUES.map(
  (value) => ({ value, label: t(`recurrence.type.${value}`) }),
);

export const getUnitOptions = (
  customValue: number | null,
): { value: CustomIntervalUnit; label: string }[] =>
  CUSTOM_INTERVAL_UNIT_VALUES.map((value) => ({
    value,
    label: t(`recurrence.unit.${value}`, { count: customValue || 1 }),
  }));

const isRecurrence = (value: string): value is Recurrence =>
  RECURRENCE_VALUES.some((recurrence) => recurrence === value);

export const getRecurrenceLabel = (
  recurrence: string,
  customValue: number | null,
  customUnit: CustomIntervalUnit | null,
) => {
  if (recurrence === "custom") {
    if (!customValue || !customUnit) return t("recurrence.type.custom");
    return t(`recurrence.everyInterval.${customUnit}`, { count: customValue });
  }
  return isRecurrence(recurrence) ? t(`recurrence.type.${recurrence}`) : recurrence;
};
