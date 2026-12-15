import type { DeletionImpact } from "app/services/categoryQueries";

export const countLabel = (count: number, noun: string) =>
  `${count} ${noun}${count === 1 ? "" : "s"}`;

const recordsLabel = ({ transactions, upcomingPayments }: DeletionImpact) =>
  [
    transactions ? countLabel(transactions, "transaction") : null,
    upcomingPayments ? countLabel(upcomingPayments, "upcoming payment") : null,
  ]
    .filter(Boolean)
    .join(" and ");

export const paidPaymentsLabel = (count: number) => countLabel(count, "paid upcoming payment");

export const hasRecords = (impact: DeletionImpact) =>
  impact.transactions > 0 || impact.upcomingPayments > 0;

export const categoryDeletionMessage = (impact: DeletionImpact) => {
  const undo = "This action cannot be undone.";
  if (!hasRecords(impact)) return undo;

  const unpaid = impact.unpaidInstances
    ? ` ${paidPaymentsLabel(impact.unpaidInstances)} will show as unpaid again.`
    : "";
  const balance = impact.transactions ? " Wallet balances will change." : "";
  return `${recordsLabel(impact)} will be permanently deleted.${balance}${unpaid} ${undo}`;
};

const recordsNoun = ({ transactions, upcomingPayments }: DeletionImpact) => {
  if (transactions && upcomingPayments) return "all";
  const [count, noun] = transactions ? [transactions, "transaction"] : [upcomingPayments, "payment"];
  return count === 1 ? noun : `${noun}s`;
};

export const subcategoryRemovalButtons = (impact: DeletionImpact) => {
  const noun = recordsNoun(impact);
  return { keep: `Keep ${noun}`, delete: `Delete ${noun}` };
};

export const subcategoryRemovalMessage =(impact: DeletionImpact) => {
  const isSingle = impact.transactions + impact.upcomingPayments === 1;
  const them = isSingle ? "it" : "them";
  const unpaid = impact.unpaidInstances
    ? ` Deleting ${them} marks ${paidPaymentsLabel(impact.unpaidInstances)} as unpaid again.`
    : "";

  return `${recordsLabel(impact)} ${isSingle ? "uses" : "use"} this subcategory. Keep ${them} without a subcategory, or delete ${them}?${unpaid}`;
};
