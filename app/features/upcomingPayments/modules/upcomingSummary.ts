import { formatDecimalDigits } from "modules/numbers";
import { upcomingPaymentStrings } from "constants/strings";
import type { UpcomingMonthRow } from "app/queries/upcomingPayments";
import { isInstanceMissed } from "./upcomingPaymentStatus";

type CountRow = Pick<UpcomingMonthRow, "upcomingPaymentId" | "status" | "dueDate" | "staleSince">;

type ForecastRow = Pick<
  UpcomingMonthRow,
  "expectedAmount" | "estimatedAmount" | "currencyCode" | "currencySymbol" | "staleSince"
>;

type ForecastLine = { currency: string; total: number; isEstimated: boolean };

// A payment that needs review counts once, whatever its instances.
export const countSummary = (rows: CountRow[]) => {
  const active = rows.filter((row) => row.staleSince == null);
  const missed = active.filter(isInstanceMissed).length;
  const needsReview = new Set(
    rows.filter((row) => row.staleSince != null).map((row) => row.upcomingPaymentId),
  ).size;
  return { missed, due: active.length - missed, needsReview };
};

export const formatForecast = (
  rows: ForecastRow[],
  { delimiter, decimal }: { delimiter: string; decimal: string },
): { text: string; isEstimated: boolean } | null => {
  const totals = new Map<string, ForecastLine>();
  let variableCount = 0;
  for (const row of rows) {
    if (row.staleSince != null) continue;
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

  const lines = Array.from(totals.values());
  const isEstimated = lines.some((line) => line.isEstimated);
  const amountText = lines
    .map((line) => {
      const amount = formatDecimalDigits(line.total, delimiter, decimal);
      const text = line.currency ? `${amount} ${line.currency}` : amount;
      return line.isEstimated ? `~${text}` : text;
    })
    .join(" · ");
  if (variableCount === 0) return { text: amountText, isEstimated };
  const variableText = upcomingPaymentStrings.variableCount(variableCount);
  return {
    text: amountText ? `${amountText} + ${variableText}` : variableText,
    isEstimated,
  };
};
