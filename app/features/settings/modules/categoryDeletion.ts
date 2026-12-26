import type { DeletionImpact } from "app/services/categoryQueries";
import { t } from "app/i18n";

export const sentences = (...parts: (string | null)[]) => parts.filter(Boolean).join(" ");

export const hasRecords = (impact: DeletionImpact) =>
  impact.transactions > 0 || impact.upcomingPayments > 0;

const recordsLabel = ({ transactions, upcomingPayments }: DeletionImpact) => {
  const transactionsLabel = t("deletion.transactionCount", { count: transactions });
  const paymentsLabel = t("deletion.upcomingPaymentCount", { count: upcomingPayments });

  if (transactions && upcomingPayments) {
    return t("deletion.bothRecords", {
      transactions: transactionsLabel,
      upcomingPayments: paymentsLabel,
    });
  }
  return transactions ? transactionsLabel : paymentsLabel;
};

export const categoryDeletionMessage = (impact: DeletionImpact) => {
  if (!hasRecords(impact)) return t("deletion.cannotBeUndone");

  return sentences(
    t("deletion.willBeDeleted", { records: recordsLabel(impact) }),
    impact.transactions ? t("deletion.balancesWillChange") : null,
    impact.unpaidInstances ? t("deletion.willShowUnpaid", { count: impact.unpaidInstances }) : null,
    t("deletion.cannotBeUndone"),
  );
};

export const subcategoryRemovalButtons = ({ transactions, upcomingPayments }: DeletionImpact) => {
  if (transactions && upcomingPayments) {
    return { keep: t("deletion.keepAll"), delete: t("deletion.deleteAll") };
  }
  return transactions
    ? {
        keep: t("deletion.keepTransactions", { count: transactions }),
        delete: t("deletion.deleteTransactions", { count: transactions }),
      }
    : {
        keep: t("deletion.keepPayments", { count: upcomingPayments }),
        delete: t("deletion.deletePayments", { count: upcomingPayments }),
      };
};

export const subcategoryRemovalMessage = (impact: DeletionImpact) => {
  const count = impact.transactions + impact.upcomingPayments;

  return sentences(
    t("deletion.subcategoryRecords", { count, records: recordsLabel(impact) }),
    impact.unpaidInstances
      ? t("deletion.deletingMarksUnpaid", {
          count,
          payments: t("deletion.paidUpcomingPaymentCount", { count: impact.unpaidInstances }),
        })
      : null,
  );
};
