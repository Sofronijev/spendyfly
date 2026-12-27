import { t } from "app/i18n";
import { addMonths, format, formatISO, isToday, isYesterday, parse, parseISO } from "date-fns";

export const dateIsoFormat = "yyyy-MM-dd";
export const dayAndMonthFormat = "dd MMM";
export const calendarDateFormat = "E, dd MMM yyyy";
export const monthYearFormat = "yyyy-MM";
export const dueDateFormat = "E, d MMM";

// Format used on the Drizzle SQLite db
export const apiIsoFormat = "yyyy-MM-dd'T'HH:mm:ssXXX";

// new Date("2026-03") is UTC midnight, which is still February west of UTC
export const parseMonth = (month: string) => parse(month, monthYearFormat, new Date());

export const shiftMonth = (month: string, amount: number) =>
  format(addMonths(parseMonth(month), amount), monthYearFormat);

export const getMonthAndYear = (month: string) => {
  // LLLL: a month without a day has its own form in Russian and Ukrainian
  const label = format(parseMonth(month), "LLLL y");
  return label.charAt(0).toUpperCase() + label.slice(1);
};

export const getMonth = (date: Date) => format(date, "MMMM");

export const getFormattedDate = (date: Date | string | number, dateFormat = dateIsoFormat) =>
  format(new Date(date), dateFormat);

export const formatIsoDate = (date: Date | string | number) => formatISO(new Date(date));

export const formatTime = (date: Date | string | number) => format(new Date(date), "HH:mm");

export const formatDayString = (date: Date | string | number) => {
  const getDate = new Date(date);
  if (isToday(getDate)) return t("dateAndTime.today");
  if (isYesterday(getDate)) return t("dateAndTime.yesterday");
  return getFormattedDate(getDate, dayAndMonthFormat);
};

// "Today, 18:42" / "Yesterday, 09:15" / "Mon, 04 Oct 2026, 09:15"
export const formatBackupDate = (date: Date | string | number) => {
  const getDate = new Date(date);
  let day = getFormattedDate(getDate, calendarDateFormat);
  if (isToday(getDate)) day = t("dateAndTime.today");
  if (isYesterday(getDate)) day = t("dateAndTime.yesterday");
  return `${day}, ${formatTime(getDate)}`;
};

// Short label for a due date: "Yesterday" / "Today" / "Tomorrow" / date ("15 Jun").
// Only the day-either-side window gets a relative label; anything further shows
// the actual date, since a relative count is ambiguous beyond that window.
export const dueDateShortLabel = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseISO(iso);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === -1) return t("dateAndTime.yesterday");
  if (diff === 0) return t("dateAndTime.today");
  if (diff === 1) return t("dateAndTime.tomorrow");
  return format(due, "d MMM");
};

// Relative label for a date vs today ("Today", "Tomorrow", "in 5 days", "3 days ago").
export const relativeDaysLabel = (iso: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = parseISO(iso);
  due.setHours(0, 0, 0, 0);
  const diff = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return t("dateAndTime.today");
  if (diff === 1) return t("dateAndTime.tomorrow");
  if (diff === -1) return t("dateAndTime.yesterday");
  if (diff > 0) return t("dateAndTime.inDays", { count: diff });
  return t("dateAndTime.daysAgo", { count: Math.abs(diff) });
};
