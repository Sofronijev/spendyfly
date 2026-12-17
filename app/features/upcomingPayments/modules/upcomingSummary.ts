import { formatDecimalDigits } from "modules/numbers";
import { upcomingPaymentStrings } from "constants/strings";
import type { UpcomingInstanceSectionRow } from "app/queries/upcomingPayments";
import { isInstanceMissed } from "./upcomingPaymentStatus";

type CountRow = Pick<UpcomingInstanceSectionRow, "status" | "dueDate">;

type ForecastRow = Pick<
  UpcomingInstanceSectionRow,
  "expectedAmount" | "estimatedAmount" | "currencyCode" | "currencySymbol"
>;

type ForecastLine = { currency: string; total: number; isEstimated: boolean };

export const countMissedAndDue = (rows: CountRow[]) => {
  const missed = rows.filter(isInstanceMissed).length;
  return { missed, due: rows.length - missed };
};

export const formatForecast = (
  rows: ForecastRow[],
  { delimiter, decimal }: { delimiter: string; decimal: string },
): string | null => {
  const totals = new Map<string, ForecastLine>();
  let variableCount = 0;
  for (const row of rows) {
    const amount = row.expectedAmount ?? row.estimatedAmount;
    if (amount == null) {
      variableCount++;
      continue;
    }
    const isEstimated = row.expectedAmount == null;
    const currency = row.currencySymbol || row.currencyCode || "";
    const existing = totals.get(currency);
    if (existing) {
      existing.total += amount;
      existing.isEstimated ||= isEstimated;
    } else {
      totals.set(currency, { currency, total: amount, isEstimated });
    }
  }
  if (totals.size === 0 && variableCount === 0) return null;

  const amountText = Array.from(totals.values())
    .map((line) => {
      const amount = formatDecimalDigits(line.total, delimiter, decimal);
      const text = line.currency ? `${amount} ${line.currency}` : amount;
      return line.isEstimated ? `~${text}` : text;
    })
    .join(" · ");
  if (variableCount === 0) return amountText;
  const variableText = upcomingPaymentStrings.variableCount(variableCount);
  return amountText ? `${amountText} + ${variableText}` : variableText;
};
