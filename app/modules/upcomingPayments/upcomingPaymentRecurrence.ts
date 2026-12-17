import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  differenceInCalendarMonths,
  endOfDay,
  parseISO,
} from "date-fns";
import { formatIsoDate } from "modules/timeAndDate";

type RecurrenceRule = {
  recurrence: "none" | "daily" | "weekly" | "monthly" | "yearly" | "custom";
  customIntervalValue: number | null;
  customIntervalUnit: "day" | "week" | "month" | null;
  firstDueDate: string;
  endDate: string | null;
};

type Step = { unit: "day" | "month"; size: number };

const getStep = (rule: RecurrenceRule): Step | null => {
  switch (rule.recurrence) {
    case "daily":
      return { unit: "day", size: 1 };
    case "weekly":
      return { unit: "day", size: 7 };
    case "monthly":
      return { unit: "month", size: 1 };
    case "yearly":
      return { unit: "month", size: 12 };
    case "custom": {
      const value = rule.customIntervalValue;
      if (!value || value <= 0 || !rule.customIntervalUnit) return null;
      if (rule.customIntervalUnit === "month") return { unit: "month", size: value };
      return { unit: "day", size: rule.customIntervalUnit === "week" ? value * 7 : value };
    }
    default:
      return null;
  }
};

// Always counted from the first date: stepping from the previous one drifts (Jan 31 → Feb 28 → Mar 28).
const getOccurrence = (first: Date, step: Step, index: number) =>
  step.unit === "day" ? addDays(first, index * step.size) : addMonths(first, index * step.size);

// An index whose occurrence is on or before `date`, so long schedules don't loop from the start.
const indexOnOrBefore = (first: Date, step: Step, date: Date) => {
  const diff =
    step.unit === "day"
      ? differenceInCalendarDays(date, first)
      : differenceInCalendarMonths(date, first) - 1;
  return Math.max(0, Math.floor(diff / step.size));
};

// The end date is a whole day: the picker stores midnight, payments keep their time of day.
export const parseEndDate = (endDate: string) => endOfDay(parseISO(endDate));

export const getNextDueDate = (rule: RecurrenceRule, afterDate: string): string | null => {
  const step = getStep(rule);
  if (!step) return null;

  const first = parseISO(rule.firstDueDate);
  const after = parseISO(afterDate);

  let index = Math.max(1, indexOnOrBefore(first, step, after));
  while (getOccurrence(first, step, index) <= after) index++;

  // Instances created before the drift fix sit off schedule (e.g. Mar 28 instead of Mar 31).
  // Treat such a date as the nearest occurrence so the same period doesn't get a second one.
  const previous = getOccurrence(first, step, index - 1);
  const current = getOccurrence(first, step, index);
  if (current.getTime() - after.getTime() < after.getTime() - previous.getTime()) index++;

  const next = getOccurrence(first, step, index);
  if (rule.endDate && next > parseEndDate(rule.endDate)) return null;
  return formatIsoDate(next);
};

export const getFirstDueDateOnOrAfter = (rule: RecurrenceRule, fromDate: string): string | null => {
  const first = parseISO(rule.firstDueDate);
  const from = parseISO(fromDate);
  if (first >= from) return rule.firstDueDate;

  const step = getStep(rule);
  if (!step) return null;

  let index = indexOnOrBefore(first, step, from);
  while (getOccurrence(first, step, index) < from) index++;

  const next = getOccurrence(first, step, index);
  if (rule.endDate && next > parseEndDate(rule.endDate)) return null;
  return formatIsoDate(next);
};

export const countOccurrences =(rule: RecurrenceRule, endDate: string): number | null => {
  const step = getStep(rule);
  if (!step) return null;

  const first = parseISO(rule.firstDueDate);
  const end = parseEndDate(endDate);
  if (first > end) return 0;

  let lastIndex = indexOnOrBefore(first, step, end);
  while (getOccurrence(first, step, lastIndex + 1) <= end) lastIndex++;
  return lastIndex + 1;
};
