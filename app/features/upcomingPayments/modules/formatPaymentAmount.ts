import { formatDecimalDigits } from "modules/numbers";
import { upcomingPaymentStrings } from "constants/strings";

type Options = {
  delimiter: string;
  decimal: string;
  currency?: string;
  nullLabel?: string;
};

export const formatPaymentAmount = (
  amount: number | null | undefined,
  { delimiter, decimal, currency, nullLabel = "—" }: Options,
) => {
  if (amount == null) return nullLabel;
  const formatted = formatDecimalDigits(amount, delimiter, decimal);
  return currency ? `${formatted} ${currency}` : formatted;
};

// isEstimate marks text that is not a set amount, for muted styling
export const formatExpectedAmount = (
  amount: number | null | undefined,
  estimatedAmount: number | null | undefined,
  opts: Omit<Options, "nullLabel">,
): { text: string; isEstimate: boolean } => {
  if (amount != null) return { text: formatPaymentAmount(amount, opts), isEstimate: false };
  if (estimatedAmount != null) {
    return { text: `~${formatPaymentAmount(estimatedAmount, opts)}`, isEstimate: true };
  }
  return { text: upcomingPaymentStrings.varies, isEstimate: true };
};

type InstanceAmountRow = {
  status: string;
  expectedAmount: number | null;
  transactionAmount: number | null;
};

// A skipped instance shows no amount: the badge already says why
export const getInstanceAmount = (
  row: InstanceAmountRow,
  estimatedAmount: number | null,
): { amount: number | null; isEstimate: boolean } => {
  if (row.status === "canceled") return { amount: null, isEstimate: false };
  if (row.transactionAmount != null) {
    return { amount: Math.abs(row.transactionAmount), isEstimate: false };
  }
  if (row.expectedAmount != null) return { amount: row.expectedAmount, isEstimate: false };
  if (row.status === "pending" && estimatedAmount != null) {
    return { amount: estimatedAmount, isEstimate: true };
  }
  return { amount: null, isEstimate: false };
};
