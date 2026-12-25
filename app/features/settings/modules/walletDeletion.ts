import type { WalletDeletionImpact } from "app/services/walletQueries";
import { deletionStrings } from "constants/strings";
import { sentences } from "./categoryDeletion";

export const walletDeletionMessage = (impact: WalletDeletionImpact) => {
  if (!impact.transactions) return deletionStrings.cannotBeUndone;

  return sentences(
    deletionStrings.willBeDeleted(impact.transactions, 0),
    impact.transfers ? deletionStrings.transfersStay : null,
    impact.unpaidInstances ? deletionStrings.willShowUnpaid(impact.unpaidInstances) : null,
    deletionStrings.cannotBeUndone,
  );
};
