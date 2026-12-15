import type { WalletDeletionImpact } from "app/services/walletQueries";
import { countLabel, paidPaymentsLabel } from "./categoryDeletion";

export const walletDeletionMessage = (impact: WalletDeletionImpact) => {
  const undo = "This action cannot be undone.";
  if (!impact.transactions) return undo;

  const transfers = impact.transfers
    ? " Transfers with your other wallets stay in those wallets."
    : "";
  const unpaid = impact.unpaidInstances
    ? ` ${paidPaymentsLabel(impact.unpaidInstances)} will show as unpaid again.`
    : "";
  return `${countLabel(impact.transactions, "transaction")} will be permanently deleted.${transfers}${unpaid} ${undo}`;
};
