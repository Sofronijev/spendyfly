import type { DeletionImpact } from "app/services/categoryQueries";
import { deletionStrings } from "constants/strings";

const recordsLabel = ({ transactions, upcomingPayments }: DeletionImpact) => {
  if (transactions && upcomingPayments) {
    return deletionStrings.both(
      deletionStrings.transactions(transactions),
      deletionStrings.upcomingPayments(upcomingPayments),
    );
  }
  return transactions
    ? deletionStrings.transactions(transactions)
    : deletionStrings.upcomingPayments(upcomingPayments);
};

export const sentences = (...parts: (string | null)[]) => parts.filter(Boolean).join(" ");

export const hasRecords = (impact: DeletionImpact) =>
  impact.transactions > 0 || impact.upcomingPayments > 0;

export const categoryDeletionMessage = (impact: DeletionImpact) => {
  if (!hasRecords(impact)) return deletionStrings.cannotBeUndone;

  return sentences(
    deletionStrings.willBeDeleted(recordsLabel(impact)),
    impact.transactions ? deletionStrings.balancesWillChange : null,
    impact.unpaidInstances
      ? deletionStrings.willShowUnpaid(deletionStrings.paidUpcomingPayments(impact.unpaidInstances))
      : null,
    deletionStrings.cannotBeUndone,
  );
};

export const subcategoryRemovalButtons = ({ transactions, upcomingPayments }: DeletionImpact) => {
  if (transactions && upcomingPayments) {
    return { keep: deletionStrings.keepAll, delete: deletionStrings.deleteAll };
  }
  return transactions
    ? {
        keep: deletionStrings.keepTransactions(transactions),
        delete: deletionStrings.deleteTransactions(transactions),
      }
    : {
        keep: deletionStrings.keepPayments(upcomingPayments),
        delete: deletionStrings.deletePayments(upcomingPayments),
      };
};

export const subcategoryRemovalMessage = (impact: DeletionImpact) => {
  const isSingle = impact.transactions + impact.upcomingPayments === 1;

  return sentences(
    deletionStrings.subcategoryRecords(recordsLabel(impact), isSingle),
    impact.unpaidInstances
      ? deletionStrings.deletingMarksUnpaid(
          deletionStrings.paidUpcomingPayments(impact.unpaidInstances),
          isSingle,
        )
      : null,
  );
};
