import type { WalletDeletionImpact } from "app/services/walletQueries";
import { t } from "app/i18n";
import { sentences } from "./categoryDeletion";

export const walletDeletionMessage = (impact: WalletDeletionImpact) => {
  if (!impact.transactions) return t("deletion.cannotBeUndone");

  return sentences(
    t("deletion.willBeDeleted", {
      records: t("deletion.transactionCount", { count: impact.transactions }),
    }),
    impact.transfers ? t("deletion.transfersStay") : null,
    impact.unpaidInstances ? t("deletion.willShowUnpaid", { count: impact.unpaidInstances }) : null,
    t("deletion.cannotBeUndone"),
  );
};
