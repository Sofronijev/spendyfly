import { upcomingPaymentStrings } from "constants/strings";
import { formatPaymentAmount } from "./formatPaymentAmount";

type PaidRow = {
  status: string;
  expectedAmount: number | null;
  transactionAmount: number | null;
  paidCurrencyCode: string | null;
  paidCurrencySymbol: string | null;
};

type Separators = { delimiter: string; decimal: string };

const addTo = (totals: Map<string, number>, currency: string, amount: number) =>
  totals.set(currency, (totals.get(currency) ?? 0) + amount);

const joinTotals = (totals: Map<string, number>, separators: Separators) =>
  Array.from(totals, ([currency, total]) =>
    formatPaymentAmount(total, { ...separators, currency }),
  ).join(" · ");

// Paid elsewhere has no transaction, so it counts at its expected amount, in the payment's currency
export const formatPaidTotal = (
  rows: PaidRow[],
  paymentCurrency: string,
  separators: Separators,
): { total: string; elsewhere: string | null } | null => {
  const totals = new Map<string, number>();
  const elsewhere = new Map<string, number>();
  let elsewhereWithoutAmount = 0;

  for (const row of rows) {
    if (row.status === "paid" && row.transactionAmount != null) {
      const currency = row.paidCurrencySymbol || row.paidCurrencyCode || paymentCurrency;
      addTo(totals, currency, Math.abs(row.transactionAmount));
    } else if (row.status === "paidOther") {
      if (row.expectedAmount == null) {
        elsewhereWithoutAmount++;
        continue;
      }
      addTo(totals, paymentCurrency, row.expectedAmount);
      addTo(elsewhere, paymentCurrency, row.expectedAmount);
    }
  }
  if (totals.size === 0 && elsewhereWithoutAmount === 0) return null;

  const elsewhereParts = [
    elsewhere.size > 0 && upcomingPaymentStrings.paidElsewhereIncluded(joinTotals(elsewhere, separators)),
    elsewhereWithoutAmount > 0 && upcomingPaymentStrings.paidElsewhereNoAmount(elsewhereWithoutAmount),
  ].filter((part) => part !== false);

  return {
    total: upcomingPaymentStrings.totalPaid(
      totals.size > 0
        ? joinTotals(totals, separators)
        : formatPaymentAmount(0, { ...separators, currency: paymentCurrency }),
    ),
    elsewhere: elsewhereParts.length > 0 ? elsewhereParts.join(" · ") : null,
  };
};
